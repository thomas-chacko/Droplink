import { hashPassword } from "@/lib/bcrypt";
import { hashPasswordResetToken } from "@/lib/auth/tokens";
import { badRequest, handleError } from "@/lib/errors";
import { ok } from "@/lib/response";
import { resetPasswordSchema } from "@/lib/validators/auth";
import { parseBody } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import RefreshTokenModel from "@/server/models/RefreshToken";
import UserModel from "@/server/models/User";
import VerificationTokenModel from "@/server/models/VerificationToken";

export async function POST(req: Request) {
    try {
        const { token, password } = await parseBody(req, resetPasswordSchema);
        await connectDB();

        const now = new Date();
        const tokenHash = hashPasswordResetToken(token);

        const tokenDoc = await VerificationTokenModel.findOneAndUpdate(
            {
                type: "reset",
                tokenHash,
                usedAt: { $exists: false },
                expiresAt: { $gt: now },
            },
            { $set: { usedAt: now } },
            { new: false }
        );

        if (!tokenDoc) {
            throw badRequest("Reset link is invalid or has expired", "INVALID_RESET_TOKEN");
        }

        const passwordHash = await hashPassword(password);
        await UserModel.updateOne(
            { _id: tokenDoc.userId, deletedAt: { $exists: false } },
            { $set: { password: passwordHash } }
        );

        await RefreshTokenModel.updateMany(
            { userId: tokenDoc.userId, revokedAt: { $exists: false } },
            { $set: { revokedAt: now } }
        );

        return ok(null, "Password reset successfully. You can now log in.");
    } catch (error) {
        return handleError(error);
    }
}
