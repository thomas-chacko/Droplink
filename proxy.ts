import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { ADMIN_ROLES } from "@/constants/enums";
import { REFRESH_COOKIE, SESSION_COOKIE } from "@/lib/auth/session";
import { verifyAccessToken, verifyRefreshToken } from "@/lib/jwt";

// Optimistic check on the JWT only (no DB).
export async function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;

    if (pathname === "/") {
        return NextResponse.next();
    }

    const accessToken = request.cookies.get(SESSION_COOKIE)?.value;
    const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;

    const session = accessToken ? verifyAccessToken(accessToken) : null;
    const hasRefresh = !session && refreshToken ? Boolean(verifyRefreshToken(refreshToken)) : false;

    if (pathname === "/login" || pathname === "/signup") {
        return session || hasRefresh
            ? NextResponse.redirect(new URL("/dashboard", request.url))
            : NextResponse.next();
    }

    if (!session && !hasRefresh) {
        return NextResponse.redirect(new URL("/login", request.url));
    }

    if (pathname.startsWith("/admin") && session && !ADMIN_ROLES.includes(session.role)) {
        return NextResponse.redirect(new URL("/dashboard", request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: ["/", "/dashboard/:path*", "/admin/:path*", "/login", "/signup"],
};
