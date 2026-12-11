import { NextRequest } from "next/server";
import { verificationCodeEmail } from "@/emails/templates";
import { requireAuth } from "@/lib/auth/guards";
import { createEmailVerificationCode } from "@/lib/auth/tokens";
import { sendEmail } from "@/lib/email";
import { handleError, notFound } from "@/lib/errors";
import { enforceRateLimit } from "@/lib/rate-limit";
import { ok } from "@/lib/response";
import connectDB from "@/server/db/connection";
import UserModel from "@/server/models/User";

export async function POST(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        await connectDB();

        const user = await UserModel.findById(auth.userId).select("username email emailVerified deletedAt");
        if (!user || user.deletedAt) {
            throw notFound("User not found", "NOT_FOUND");
        }

        if (user.emailVerified) {
            return ok(null, "Email is already verified");
        }

        await enforceRateLimit(
            { key: `resend-verify-1m:${auth.userId}`, limit: 1, windowSeconds: 60 },
            "Please wait a minute before requesting another code."
        );
        await enforceRateLimit(
            { key: `resend-verify-1d:${auth.userId}`, limit: 5, windowSeconds: 86400 },
            "Daily verification code limit reached. Please try again tomorrow."
        );

        const code = await createEmailVerificationCode(auth.userId);
        const template = verificationCodeEmail({ username: user.username, code });
        await sendEmail({ to: user.email, ...template });

        return ok(null, "Verification code sent");
    } catch (error) {
        return handleError(error);
    }
}
