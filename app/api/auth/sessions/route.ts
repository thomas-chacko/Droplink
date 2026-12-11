import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { REFRESH_COOKIE } from "@/lib/auth/session";
import { hashRefreshToken } from "@/lib/auth/tokens";
import { handleError } from "@/lib/errors";
import { ok } from "@/lib/response";
import connectDB from "@/server/db/connection";
import RefreshTokenModel from "@/server/models/RefreshToken";

export async function GET(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        await connectDB();

        const currentRefresh = request.cookies.get(REFRESH_COOKIE)?.value;
        const currentHash = currentRefresh ? hashRefreshToken(currentRefresh) : null;

        const sessions = await RefreshTokenModel.find({
            userId: auth.userId,
            revokedAt: { $exists: false },
            expiresAt: { $gt: new Date() },
        })
            .sort({ createdAt: -1 })
            .select("_id tokenHash userAgent ip createdAt expiresAt")
            .lean();

        const items = sessions.map((session) => ({
            id: String(session._id),
            userAgent: session.userAgent ?? "Unknown device",
            ip: session.ip ?? "unknown",
            createdAt: session.createdAt,
            expiresAt: session.expiresAt,
            isCurrent: currentHash !== null && session.tokenHash === currentHash,
        }));

        return ok(items, "Sessions fetched successfully");
    } catch (error) {
        return handleError(error);
    }
}
