import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { RESERVED_USERNAMES } from "@/constants/reserved-usernames";
import { isBlocked } from "@/lib/auth/guards";
import { setAuthCookies } from "@/lib/auth/session";
import { issueSessionTokens } from "@/lib/auth/tokens";
import { env } from "@/lib/env";
import { getPlatformSettings, isExtraReservedUsername } from "@/lib/platform-settings";
import connectDB from "@/server/db/connection";
import RefreshTokenModel from "@/server/models/RefreshToken";
import UserModel from "@/server/models/User";

const OAUTH_STATE_COOKIE = "droplink_oauth_state";

interface GoogleUserInfo {
    id: string;
    email: string;
    verified_email: boolean;
    name?: string;
    picture?: string;
}

function getRequestOrigin(request: NextRequest): string {
    const forwardedHost = request.headers.get("x-forwarded-host");
    const forwardedProto = request.headers.get("x-forwarded-proto") || "https";
    if (forwardedHost) {
        return `${forwardedProto}://${forwardedHost}`;
    }
    return request.nextUrl.origin || env.NEXT_PUBLIC_APP_URL;
}

function redirectWithError(code: string, origin: string) {
    const response = NextResponse.redirect(new URL(`/login?error=${encodeURIComponent(code)}`, origin));
    response.cookies.set(OAUTH_STATE_COOKIE, "", { path: "/", maxAge: 0 });
    return response;
}

async function generateUniqueUsername(email: string, extraReserved: string[]): Promise<string> {
    const rawPrefix = email.split("@")[0]?.toLowerCase().replace(/[^a-z0-9_]/g, "") ?? "user";
    const base = rawPrefix.length >= 3 ? rawPrefix.slice(0, 22) : `${rawPrefix}user`.slice(0, 22);

    if (!RESERVED_USERNAMES.has(base) && !isExtraReservedUsername(base, extraReserved)) {
        const exists = await UserModel.exists({ username: base });
        if (!exists) return base;
    }

    for (let i = 0; i < 10; i++) {
        const suffix = crypto.randomInt(1000, 9999).toString();
        const candidate = `${base}_${suffix}`.slice(0, 30);
        if (!RESERVED_USERNAMES.has(candidate) && !isExtraReservedUsername(candidate, extraReserved)) {
            const exists = await UserModel.exists({ username: candidate });
            if (!exists) return candidate;
        }
    }

    return `user_${crypto.randomBytes(4).toString("hex")}`;
}

export async function GET(request: NextRequest) {
    const origin = getRequestOrigin(request);

    if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
        return redirectWithError("google_not_configured", origin);
    }

    const { searchParams } = request.nextUrl;
    const code = searchParams.get("code");
    const state = searchParams.get("state");
    const oauthError = searchParams.get("error");
    const storedState = request.cookies.get(OAUTH_STATE_COOKIE)?.value;

    if (oauthError || !code || !state || !storedState || state !== storedState) {
        return redirectWithError("oauth_failed", origin);
    }

    try {
        const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: new URLSearchParams({
                code,
                client_id: env.GOOGLE_CLIENT_ID,
                client_secret: env.GOOGLE_CLIENT_SECRET,
                redirect_uri: `${origin}/api/auth/google/callback`,
                grant_type: "authorization_code",
            }),
        });

        if (!tokenRes.ok) {
            return redirectWithError("oauth_failed", origin);
        }

        const tokenData = (await tokenRes.json()) as { access_token?: string };
        if (!tokenData.access_token) {
            return redirectWithError("oauth_failed", origin);
        }

        const profileRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
            headers: { Authorization: `Bearer ${tokenData.access_token}` },
        });

        if (!profileRes.ok) {
            return redirectWithError("oauth_failed", origin);
        }

        const profile = (await profileRes.json()) as GoogleUserInfo;
        if (!profile.id || !profile.email || !profile.verified_email) {
            return redirectWithError("oauth_unverified_email", origin);
        }

        await connectDB();
        const platform = await getPlatformSettings();
        if (!platform.googleLoginEnabled) {
            return redirectWithError("google_disabled", origin);
        }

        const email = profile.email.toLowerCase();

        let user = await UserModel.findOne({ googleId: profile.id });
        let matchedByEmail = false;
        if (!user) {
            user = await UserModel.findOne({ email });
            matchedByEmail = Boolean(user);
        }

        if (user) {
            if (user.deletedAt || isBlocked(user.status)) {
                return redirectWithError("account_blocked", origin);
            }

            const now = new Date();
            const isUnverifiedEmailMatch = matchedByEmail && !user.emailVerified;

            if (isUnverifiedEmailMatch) {
                // Revoke any pre-existing sessions created before the real owner verified via Google.
                await RefreshTokenModel.updateMany(
                    { userId: user._id, revokedAt: { $exists: false } },
                    { $set: { revokedAt: now } }
                );
            }

            await UserModel.updateOne(
                { _id: user._id },
                {
                    $set: {
                        ...(user.googleId ? {} : { googleId: profile.id }),
                        ...(isUnverifiedEmailMatch
                            ? { emailVerified: true, emailVerifiedAt: now, "settings.isPublic": true }
                            : !user.emailVerified
                              ? { emailVerified: true, emailVerifiedAt: now }
                              : {}),
                        lastLoginAt: now,
                    },
                    ...(isUnverifiedEmailMatch && user.password ? { $unset: { password: 1 } } : {}),
                    $inc: { loginCount: 1 },
                }
            );
        } else {
            if (!platform.signupsEnabled) {
                return redirectWithError("signups_disabled", origin);
            }
            const username = await generateUniqueUsername(email, platform.reservedUsernames);
            user = await UserModel.create({
                username,
                email,
                googleId: profile.id,
                name: profile.name?.trim().slice(0, 30),
                avatar: profile.picture,
                emailVerified: true,
                emailVerifiedAt: new Date(),
                lastLoginAt: new Date(),
                loginCount: 1,
                settings: { isPublic: true },
            });
        }

        const { accessToken, refreshToken } = await issueSessionTokens(user, request);
        const response = NextResponse.redirect(new URL("/dashboard", origin));
        response.cookies.set(OAUTH_STATE_COOKIE, "", { path: "/", maxAge: 0 });
        return setAuthCookies(response, accessToken, refreshToken);
    } catch (error) {
        console.error("Google OAuth callback error:", error);
        return redirectWithError("oauth_failed", origin);
    }
}
