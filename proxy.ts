import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { ADMIN_ROLES } from "@/constants/enums";
import { REFRESH_COOKIE, SESSION_COOKIE } from "@/lib/auth/session";
import { verifyAccessToken, verifyRefreshToken } from "@/lib/jwt";

function isPrimaryAppHost(host: string): boolean {
    const clean = host.split(":")[0].toLowerCase();
    if (clean === "localhost" || clean === "127.0.0.1" || clean.endsWith(".vercel.app")) {
        return true;
    }
    try {
        const appHost = new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3333").hostname.toLowerCase();
        return clean === appHost || clean === `www.${appHost}`;
    } catch {
        return true;
    }
}

// Optimistic check on the JWT only (no DB), plus custom-domain rewrite on root path.
export async function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;
    const host = request.headers.get("host") || "";

    if (pathname === "/" && host && !isPrimaryAppHost(host)) {
        try {
            const lookupUrl = new URL(`/api/public/domain-lookup?host=${encodeURIComponent(host)}`, request.url);
            const res = await fetch(lookupUrl, { next: { revalidate: 60 } });
            if (res.ok) {
                const json = (await res.json()) as { data?: { username?: string | null } };
                if (json.data?.username) {
                    return NextResponse.rewrite(new URL(`/${json.data.username}`, request.url));
                }
            }
        } catch {
            // Fall through to normal app if lookup fails
        }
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
    matcher: ["/", "/dashboard/:path*", "/admin/:path*", "/login", "/signup"],
};
