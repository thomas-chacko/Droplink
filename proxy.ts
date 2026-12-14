import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { ADMIN_ROLES } from "@/constants/enums";
import { REFRESH_COOKIE, SESSION_COOKIE } from "@/lib/auth/session";
import { verifyAccessToken, verifyRefreshToken } from "@/lib/jwt";

const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

// Optimistic check on the JWT only (no DB), plus same-origin CSRF check on mutating API routes.
export async function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;

    if (pathname.startsWith("/api/")) {
        if (
            MUTATING_METHODS.has(request.method) &&
            !pathname.startsWith("/api/webhooks/") &&
            !pathname.startsWith("/api/cron/")
        ) {
            const origin = request.headers.get("origin");
            const host = request.headers.get("host");
            if (origin && host) {
                try {
                    const originHost = new URL(origin).host;
                    if (originHost !== host) {
                        return NextResponse.json(
                            { success: false, message: "Cross-origin request blocked", code: "CSRF_FORBIDDEN" },
                            { status: 403 }
                        );
                    }
                } catch {
                    return NextResponse.json(
                        { success: false, message: "Invalid Origin header", code: "CSRF_FORBIDDEN" },
                        { status: 403 }
                    );
                }
            }
        }
        return NextResponse.next();
    }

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
    matcher: ["/", "/dashboard/:path*", "/admin/:path*", "/login", "/signup", "/api/:path*"],
};
