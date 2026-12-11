import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { RESERVED_USERNAMES } from "@/constants/reserved-usernames";
import { isBlocked } from "@/lib/auth/guards";
import { setAuthCookies } from "@/lib/auth/session";
import { issueSessionTokens } from "@/lib/auth/tokens";
import { env } from "@/lib/env";
import connectDB from "@/server/db/connection";
import UserModel from "@/server/models/User";

const OAUTH_STATE_COOKIE = "droplink_oauth_state";

interface GoogleUserInfo {
    id: string;
    email: string;
    verified_email: boolean;
    name?: string;
    picture?: string;
}

function redirectWithError(code: string) {
    const response = NextResponse.redirect(new URL(`/login?error=${encodeURIComponent(code)}`, env.NEXT_PUBLIC_APP_URL));
    response.cookies.set(OAUTH_STATE_COOKIE, "", { path: "/", maxAge: 0 });
    return response;
}

async function generateUniqueUsername(email: string): Promise<string> {
    const rawPrefix = email.split("@")[0]?.toLowerCase().replace(/[^a-z0-9_]/g, "") ?? "user";
    const base = rawPrefix.length >= 3 ? rawPrefix.slice(0, 22) : `${rawPrefix}user`.slice(0, 22);

    if (!RESERVED_USERNAMES.has(base)) {
        const exists = await UserModel.exists({ username: base });
        if (!exists) return base;
    }

    for (let i = 0; i < 10; i++) {
        const suffix = crypto.randomInt(1000, 9999).toString();
        const candidate = `${base}_${suffix}`.slice(0, 30);
        if (!RESERVED_USERNAMES.has(candidate)) {
            const exists = await UserModel.exists({ username: candidate });
            if (!exists) return candidate;
        }
    }

    return `user_${crypto.randomBytes(4).toString("hex")}`;
}

export async function GET(request: NextRequest) {
    if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
        return redirectWithError("google_not_configured");
    }

    const { searchParams } = request.nextUrl;
    const code = searchParams.get("code");
    const state = searchParams.get("state");
    const oauthError = searchParams.get("error");
    const storedState = request.cookies.get(OAUTH_STATE_COOKIE)?.value;

    if (oauthError || !code || !state || !storedState || state !== storedState) {
        return redirectWithError("oauth_failed");
    }

    try {
        const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: new URLSearchParams({
                code,
                client_id: env.GOOGLE_CLIENT_ID,
                client_secret: env.GOOGLE_CLIENT_SECRET,
                redirect_uri: `${env.NEXT_PUBLIC_APP_URL}/api/auth/google/callback`,
                grant_type: "authorization_code",
            }),
        });

        if (!tokenRes.ok) {
            return redirectWithError("oauth_failed");
        }

        const tokenData = (await tokenRes.json()) as { access_token?: string };
        if (!tokenData.access_token) {
            return redirectWithError("oauth_failed");
        }

        const profileRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
            headers: { Authorization: `Bearer ${tokenData.access_token}` },
        });

        if (!profileRes.ok) {
            return redirectWithError("oauth_failed");
        }

        const profile = (await profileRes.json()) as GoogleUserInfo;
        if (!profile.id || !profile.email || !profile.verified_email) {
            return redirectWithError("oauth_unverified_email");
        }

        await connectDB();
        const email = profile.email.toLowerCase();

        let user = await UserModel.findOne({ $or: [{ googleId: profile.id }, { email }] });

        if (user) {
            if (user.deletedAt || isBlocked(user.status)) {
                return redirectWithError("account_blocked");
            }

            const now = new Date();
            await UserModel.updateOne(
                { _id: user._id },
                {
                    $set: {
                        ...(user.googleId ? {} : { googleId: profile.id }),
                        ...(!user.emailVerified ? { emailVerified: true, emailVerifiedAt: now } : {}),
                        lastLoginAt: now,
                    },
                    $inc: { loginCount: 1 },
                }
            );
        } else {
            const username = await generateUniqueUsername(email);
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
        const response = NextResponse.redirect(new URL("/dashboard", env.NEXT_PUBLIC_APP_URL));
        response.cookies.set(OAUTH_STATE_COOKIE, "", { path: "/", maxAge: 0 });
        return setAuthCookies(response, accessToken, refreshToken);
    } catch (error) {
        console.error("Google OAuth callback error:", error);
        return redirectWithError("oauth_failed");
    }
}
