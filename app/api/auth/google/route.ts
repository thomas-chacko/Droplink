import crypto from "crypto";
import { NextResponse } from "next/server";
import { env } from "@/lib/env";

const OAUTH_STATE_COOKIE = "droplink_oauth_state";

export async function GET() {
    if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
        return NextResponse.redirect(new URL("/login?error=google_not_configured", env.NEXT_PUBLIC_APP_URL));
    }

    const state = crypto.randomBytes(24).toString("hex");
    const params = new URLSearchParams({
        client_id: env.GOOGLE_CLIENT_ID,
        redirect_uri: `${env.NEXT_PUBLIC_APP_URL}/api/auth/google/callback`,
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
