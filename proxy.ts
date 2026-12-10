import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { ADMIN_ROLES } from "@/constants/enums";
import { SESSION_COOKIE } from "@/lib/auth/session";
import { verifyToken } from "@/lib/jwt";

// Optimistic check on the JWT only (no DB). Routes and /api/auth/me re-check role and status per request.
export function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;
    const token = request.cookies.get(SESSION_COOKIE)?.value;
    const session = token ? verifyToken(token) : null;

    if (pathname === "/login" || pathname === "/signup") {
        return session
            ? NextResponse.redirect(new URL("/dashboard", request.url))
            : NextResponse.next();
    }

    if (!session) {
        return NextResponse.redirect(new URL("/login", request.url));
    }

    if (pathname.startsWith("/admin") && !ADMIN_ROLES.includes(session.role)) {
        return NextResponse.redirect(new URL("/dashboard", request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: ["/dashboard/:path*", "/admin/:path*", "/login", "/signup"],
};
