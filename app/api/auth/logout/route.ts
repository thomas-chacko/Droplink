import { NextRequest, NextResponse } from "next/server";
import { clearAuthCookies, REFRESH_COOKIE } from "@/lib/auth/session";
import { hashRefreshToken } from "@/lib/auth/tokens";
import connectDB from "@/server/db/connection";
import RefreshTokenModel from "@/server/models/RefreshToken";

// Needs no auth: logging out with an expired or missing cookie must still succeed.
export async function POST(request: NextRequest) {
    const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;
    if (refreshToken) {
        try {
            await connectDB();
            await RefreshTokenModel.updateOne(
                { tokenHash: hashRefreshToken(refreshToken), revokedAt: { $exists: false } },
                { $set: { revokedAt: new Date() } }
            );
        } catch (error) {
            console.error("Failed to revoke refresh token on logout:", error);
        }
    }

    const response = NextResponse.json({ success: true, message: "Logged out" });
    return clearAuthCookies(response);
}
