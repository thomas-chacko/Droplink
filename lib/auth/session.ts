import type { NextResponse } from "next/server";
import jwt from "jsonwebtoken";

export const SESSION_COOKIE = "droplink_session";

const baseOptions = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
};

export function setSessionCookie(response: NextResponse, token: string) {
    // Cookie lifetime follows the JWT's own expiry.
    const decoded = jwt.decode(token);
    const exp = typeof decoded === "object" && decoded !== null ? decoded.exp : undefined;
    const maxAge = exp ? Math.max(exp - Math.floor(Date.now() / 1000), 0) : undefined;

    response.cookies.set(SESSION_COOKIE, token, { ...baseOptions, maxAge });
    return response;
}

export function clearSessionCookie(response: NextResponse) {
    response.cookies.set(SESSION_COOKIE, "", { ...baseOptions, maxAge: 0 });
    return response;
}
