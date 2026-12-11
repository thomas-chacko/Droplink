import type { NextResponse } from "next/server";
import jwt from "jsonwebtoken";

export const SESSION_COOKIE = "droplink_session";
export const REFRESH_COOKIE = "droplink_refresh";

const baseOptions = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
};

function getMaxAge(token: string): number | undefined {
    const decoded = jwt.decode(token);
    const exp = typeof decoded === "object" && decoded !== null ? decoded.exp : undefined;
    return exp ? Math.max(exp - Math.floor(Date.now() / 1000), 0) : undefined;
}

export function setAuthCookies(response: NextResponse, accessToken: string, refreshToken: string) {
    response.cookies.set(SESSION_COOKIE, accessToken, { ...baseOptions, maxAge: getMaxAge(accessToken) });
    response.cookies.set(REFRESH_COOKIE, refreshToken, { ...baseOptions, maxAge: getMaxAge(refreshToken) });
    return response;
}

export function clearAuthCookies(response: NextResponse) {
    response.cookies.set(SESSION_COOKIE, "", { ...baseOptions, maxAge: 0 });
    response.cookies.set(REFRESH_COOKIE, "", { ...baseOptions, maxAge: 0 });
    return response;
}
