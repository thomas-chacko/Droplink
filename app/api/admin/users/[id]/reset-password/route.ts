import { NextRequest } from "next/server";
import { ADMIN_ROLES } from "@/constants/enums";
import { passwordResetEmail } from "@/emails/templates";
import { writeAuditLog } from "@/lib/audit";
import { requireAuth, requireRole } from "@/lib/auth/guards";
import { createPasswordResetToken } from "@/lib/auth/tokens";
import { sendEmail } from "@/lib/email";
import { env } from "@/lib/env";
import { handleError, notFound } from "@/lib/errors";
import { ok } from "@/lib/response";
import { objectIdSchema } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import UserModel from "@/server/models/User";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const auth = await requireAuth(request);
        requireRole(auth, ADMIN_ROLES);
        const id = objectIdSchema.parse((await params).id);

        await connectDB();
        const user = await UserModel.findById(id).select("username email deletedAt");
        if (!user || user.deletedAt) {
            throw notFound("User not found", "NOT_FOUND");
        }

        const rawToken = await createPasswordResetToken(id);
        const resetUrl = `${env.NEXT_PUBLIC_APP_URL}/reset-password?token=${encodeURIComponent(rawToken)}`;
        const template = passwordResetEmail({ username: user.username, resetUrl });
        await sendEmail({ to: user.email, ...template });

        await writeAuditLog({
            auth,
            request,
            action: "user.reset_password",
            targetType: "user",
            targetId: id,
            after: { email: user.email },
        });

        return ok(null, "Password reset email sent");
    } catch (error) {
        return handleError(error);
    }
}
