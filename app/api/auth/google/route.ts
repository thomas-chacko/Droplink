import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { env } from "@/lib/env";
import { getPlatformSettings } from "@/lib/platform-settings";

const OAUTH_STATE_COOKIE = "droplink_oauth_state";

function getRequestOrigin(request: NextRequest): string {
    const forwardedHost = request.headers.get("x-forwarded-host");
    const forwardedProto = request.headers.get("x-forwarded-proto") || "https";
    if (forwardedHost) {
        return `${forwardedProto}://${forwardedHost}`;
    }
    return request.nextUrl.origin || env.NEXT_PUBLIC_APP_URL;
}

export async function GET(request: NextRequest) {
    const origin = getRequestOrigin(request);

    if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
        return NextResponse.redirect(new URL("/login?error=google_not_configured", origin));
    }

    const platform = await getPlatformSettings();
    if (!platform.googleLoginEnabled) {
        return NextResponse.redirect(new URL("/login?error=google_disabled", origin));
    }

    const state = crypto.randomBytes(24).toString("hex");
    const params = new URLSearchParams({
        client_id: env.GOOGLE_CLIENT_ID,
        redirect_uri: `${origin}/api/auth/google/callback`,
        response_type: "code",
        scope: "openid email profile",
        state,
        prompt: "select_account",
    });

    const response = NextResponse.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
    response.cookies.set(OAUTH_STATE_COOKIE, state, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 600,
    });
    return response;
}
