import { NextRequest } from "next/server";
import { ADMIN_ROLES } from "@/constants/enums";
import { renderAdminCustomEmail } from "@/lib/admin-emails";
import { requireAuth, requireRole } from "@/lib/auth/guards";
import { sendEmail } from "@/lib/email";
import { env } from "@/lib/env";
import { handleError, notFound } from "@/lib/errors";
import { ok } from "@/lib/response";
import connectDB from "@/server/db/connection";
import UserModel from "@/server/models/User";

export async function POST(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        requireRole(auth, ADMIN_ROLES);
        await connectDB();

        const admin = await UserModel.findById(auth.userId).select("email username name").lean();
        if (!admin) {
            throw notFound("Admin user not found", "NOT_FOUND");
        }

        const rendered = renderAdminCustomEmail({
            subject: "[Droplink] SMTP Health Check Passed",
            heading: "SMTP Test Email",
            body: `Hi ${admin.name || admin.username},\n\nThis is a live SMTP verification email triggered from your Droplink Admin Dashboard.\n\nTimestamp: ${new Date().toISOString()}`,
            ctaLabel: "Open Admin Dashboard",
            ctaUrl: "/admin",
            appUrl: env.NEXT_PUBLIC_APP_URL,
            user: { username: admin.username, name: admin.name },
        });

        await sendEmail({ to: admin.email, ...rendered });

        return ok({ to: admin.email, sentAt: new Date().toISOString() }, `Test email sent to ${admin.email}`);
    } catch (error) {
        return handleError(error);
    }
}
