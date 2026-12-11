import { passwordResetEmail } from "@/emails/templates";
import { isBlocked } from "@/lib/auth/guards";
import { createPasswordResetToken } from "@/lib/auth/tokens";
import { sendEmail } from "@/lib/email";
import { env } from "@/lib/env";
import { handleError } from "@/lib/errors";
import { enforceRateLimit, getClientIp } from "@/lib/rate-limit";
import { ok } from "@/lib/response";
import { forgotPasswordSchema } from "@/lib/validators/auth";
import { parseBody } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import UserModel from "@/server/models/User";

export async function POST(req: Request) {
    try {
        const ip = getClientIp(req);
        const { email } = await parseBody(req, forgotPasswordSchema);

        await enforceRateLimit(
            { key: `forgot-ip:${ip}`, limit: 5, windowSeconds: 3600 },
            "Too many password reset requests. Please try again later."
        );
        await enforceRateLimit(
            { key: `forgot-email:${email}`, limit: 3, windowSeconds: 3600 },
            "Too many password reset requests. Please try again later."
        );

        await connectDB();

        const user = await UserModel.findOne({ email }).select("username email status deletedAt");
        if (user && !user.deletedAt && !isBlocked(user.status)) {
            const rawToken = await createPasswordResetToken(user._id.toString());
            const resetUrl = `${env.NEXT_PUBLIC_APP_URL}/reset-password?token=${encodeURIComponent(rawToken)}`;
            const template = passwordResetEmail({ username: user.username, resetUrl });
            await sendEmail({ to: user.email, ...template });
        }

        return ok(null, "If an account with that email exists, a password reset link has been sent.");
    } catch (error) {
        return handleError(error);
    }
}
