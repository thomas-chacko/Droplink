import { NextRequest, NextResponse } from "next/server";
import { isBlocked } from "@/lib/auth/guards";
import { clearAuthCookies, REFRESH_COOKIE, setAuthCookies } from "@/lib/auth/session";
import { hashRefreshToken, issueSessionTokens } from "@/lib/auth/tokens";
import { verifyRefreshToken } from "@/lib/jwt";
import { ok } from "@/lib/response";
import connectDB from "@/server/db/connection";
import RefreshTokenModel from "@/server/models/RefreshToken";
import UserModel from "@/server/models/User";

function unauthorizedRefresh(message = "Unauthorized", status = 401, code = "UNAUTHORIZED") {
    const response = NextResponse.json({ success: false, message, code }, { status });
    return clearAuthCookies(response);
}

export async function POST(request: NextRequest) {
    const rawRefresh = request.cookies.get(REFRESH_COOKIE)?.value;
    const payload = rawRefresh ? verifyRefreshToken(rawRefresh) : null;

    if (!rawRefresh || !payload) {
        return unauthorizedRefresh();
    }

    await connectDB();
    const tokenHash = hashRefreshToken(rawRefresh);
    const storedToken = await RefreshTokenModel.findOne({ tokenHash });

    // Reuse detection: if a rotated/revoked token is presented again, revoke the entire token family.
    if (!storedToken || storedToken.revokedAt || storedToken.replacedByHash) {
        if (storedToken?.familyId) {
            await RefreshTokenModel.updateMany(
                { familyId: storedToken.familyId, revokedAt: { $exists: false } },
                { $set: { revokedAt: new Date() } }
            );
        }
        return unauthorizedRefresh();
    }

    if (storedToken.expiresAt <= new Date()) {
        return unauthorizedRefresh();
    }

    const user = await UserModel.findById(storedToken.userId).select("role status deletedAt");
    if (!user || user.deletedAt) {
        await RefreshTokenModel.updateMany(
            { familyId: storedToken.familyId, revokedAt: { $exists: false } },
            { $set: { revokedAt: new Date() } }
        );
        return unauthorizedRefresh();
    }

    if (isBlocked(user.status)) {
        await RefreshTokenModel.updateMany(
            { familyId: storedToken.familyId, revokedAt: { $exists: false } },
            { $set: { revokedAt: new Date() } }
        );
        return unauthorizedRefresh("Account is not allowed to access this service", 403, "ACCOUNT_BLOCKED");
    }

    const nextTokens = await issueSessionTokens(user, request, storedToken.familyId);
    await RefreshTokenModel.updateOne(
        { _id: storedToken._id },
        { $set: { revokedAt: new Date(), replacedByHash: nextTokens.tokenHash } }
    );

    const response = ok(null, "Session refreshed");
    return setAuthCookies(response, nextTokens.accessToken, nextTokens.refreshToken);
}
