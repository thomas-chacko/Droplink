import { NextRequest } from "next/server";
import { comparePassword, hashPassword } from "@/lib/bcrypt";
import { requireAuth } from "@/lib/auth/guards";
import { REFRESH_COOKIE } from "@/lib/auth/session";
import { hashRefreshToken } from "@/lib/auth/tokens";
import { badRequest, handleError, notFound, unauthorized } from "@/lib/errors";
import { ok } from "@/lib/response";
import { changePasswordSchema } from "@/lib/validators/auth";
import { parseBody } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import RefreshTokenModel from "@/server/models/RefreshToken";
import UserModel from "@/server/models/User";

export async function POST(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        const { currentPassword, newPassword } = await parseBody(request, changePasswordSchema);
        await connectDB();

        const user = await UserModel.findById(auth.userId).select("password emailVerified deletedAt");
        if (!user || user.deletedAt) {
            throw notFound("User not found", "NOT_FOUND");
        }

        if (user.password) {
            if (!currentPassword) {
                throw badRequest("Current password is required", "CURRENT_PASSWORD_REQUIRED");
            }
            const valid = await comparePassword(currentPassword, user.password);
            if (!valid) {
                throw unauthorized("Current password is incorrect", "INVALID_PASSWORD");
            }
        }

        const passwordHash = await hashPassword(newPassword);
        await UserModel.updateOne({ _id: user._id }, { $set: { password: passwordHash } });

        // Revoke all sessions on unverified accounts; otherwise revoke all other sessions.
        const currentRefresh = request.cookies.get(REFRESH_COOKIE)?.value;
        const currentHash = currentRefresh ? hashRefreshToken(currentRefresh) : null;
        await RefreshTokenModel.updateMany(
            {
                userId: user._id,
                revokedAt: { $exists: false },
                ...(user.emailVerified && currentHash ? { tokenHash: { $ne: currentHash } } : {}),
            },
            { $set: { revokedAt: new Date() } }
        );

        return ok(null, "Password updated successfully");
    } catch (error) {
        return handleError(error);
    }
}
