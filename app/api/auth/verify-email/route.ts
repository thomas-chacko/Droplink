import crypto from "crypto";
import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { hashEmailVerifyCode } from "@/lib/auth/tokens";
import { badRequest, handleError, notFound } from "@/lib/errors";
import { ok } from "@/lib/response";
import { toAuthUser } from "@/lib/users/serialize";
import { verifyEmailSchema } from "@/lib/validators/auth";
import { parseBody } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import UserModel from "@/server/models/User";
import VerificationTokenModel from "@/server/models/VerificationToken";

const MAX_VERIFY_ATTEMPTS = 5;

function hashesMatch(a: string, b: string): boolean {
    const bufA = Buffer.from(a, "hex");
    const bufB = Buffer.from(b, "hex");
    return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
}

export async function POST(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        const { code } = await parseBody(request, verifyEmailSchema);
        await connectDB();

        const user = await UserModel.findById(auth.userId);
        if (!user || user.deletedAt) {
            throw notFound("User not found", "NOT_FOUND");
        }

        if (user.emailVerified) {
            return ok({ user: toAuthUser(user) }, "Email is already verified");
        }

        const tokenDoc = await VerificationTokenModel.findOne({
            userId: user._id,
            type: "email",
            usedAt: { $exists: false },
        }).sort({ createdAt: -1 });

        if (!tokenDoc || tokenDoc.expiresAt <= new Date()) {
            throw badRequest("Verification code has expired. Please request a new one.", "CODE_EXPIRED");
        }

        if (tokenDoc.attempts >= MAX_VERIFY_ATTEMPTS) {
            await VerificationTokenModel.updateOne({ _id: tokenDoc._id }, { $set: { usedAt: new Date() } });
            throw badRequest("Too many failed attempts. Please request a new code.", "CODE_LOCKED");
        }

        const expectedHash = hashEmailVerifyCode(auth.userId, code);
        if (!hashesMatch(expectedHash, tokenDoc.tokenHash)) {
            const nextAttempts = tokenDoc.attempts + 1;
            const update: Record<string, unknown> = { $inc: { attempts: 1 } };
            if (nextAttempts >= MAX_VERIFY_ATTEMPTS) {
                update.$set = { usedAt: new Date() };
            }
            await VerificationTokenModel.updateOne({ _id: tokenDoc._id }, update);

            if (nextAttempts >= MAX_VERIFY_ATTEMPTS) {
                throw badRequest("Too many failed attempts. Please request a new code.", "CODE_LOCKED");
            }
            throw badRequest("Invalid verification code", "INVALID_CODE");
        }

        const now = new Date();
        await VerificationTokenModel.updateOne({ _id: tokenDoc._id }, { $set: { usedAt: now } });

        const updatedUser = await UserModel.findByIdAndUpdate(
            user._id,
            { $set: { emailVerified: true, emailVerifiedAt: now, "settings.isPublic": true } },
            { new: true }
        );

        return ok({ user: toAuthUser(updatedUser ?? user) }, "Email verified successfully");
    } catch (error) {
        return handleError(error);
    }
}
