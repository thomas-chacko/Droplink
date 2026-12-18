import { NextRequest } from "next/server";
import { z } from "zod";
import { ADMIN_ROLES } from "@/constants/enums";
import { renderAdminCustomEmail, type AdminEmailAudience } from "@/lib/admin-emails";
import { getAudienceUserFilter } from "@/lib/admin-emails-server";
import { requireAuth, requireRole } from "@/lib/auth/guards";
import { sendEmail } from "@/lib/email";
import { env } from "@/lib/env";
import { badRequest, handleError, notFound } from "@/lib/errors";
import { getClientIp } from "@/lib/rate-limit";
import { ok } from "@/lib/response";
import { parseBody } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import AuditLogModel from "@/server/models/AuditLog";
import UserModel from "@/server/models/User";

const AUDIENCE_VALUES: [AdminEmailAudience, ...AdminEmailAudience[]] = [
    "single",
    "inactive_7d",
    "inactive_14d",
    "inactive_30d",
    "zero_links",
    "free_plan",
    "pro_plan",
    "unverified_email",
    "all_active",
];

const MAX_BATCH_RECIPIENTS = 150;

const sendAdminEmailSchema = z.object({
    mode: z.enum(["test", "send"]),
    audience: z.enum(AUDIENCE_VALUES),
    singleTarget: z.string().trim().max(120).optional(),
    templateId: z.string().trim().max(60).optional(),
    subject: z.string().trim().min(1, "Subject is required").max(160),
    heading: z.string().trim().min(1, "Heading is required").max(160),
    body: z.string().trim().min(1, "Message body is required").max(5000),
    ctaLabel: z.string().trim().max(60).optional(),
    ctaUrl: z.string().trim().max(500).optional(),
});

export async function POST(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        requireRole(auth, ADMIN_ROLES);

        const data = await parseBody(request, sendAdminEmailSchema);
        await connectDB();

        const appUrl = env.NEXT_PUBLIC_APP_URL;

        if (data.mode === "test") {
            const adminUser = await UserModel.findById(auth.userId).select("username name email").lean();
            if (!adminUser) {
                throw notFound("Admin user not found", "NOT_FOUND");
            }
            const rendered = renderAdminCustomEmail({
                subject: `[TEST] ${data.subject}`,
                heading: data.heading,
                body: data.body,
                ctaLabel: data.ctaLabel,
                ctaUrl: data.ctaUrl,
                appUrl,
                user: { username: adminUser.username, name: adminUser.name },
            });
            await sendEmail({ to: adminUser.email, ...rendered });
            return ok(
                { sent: 1, failed: 0, totalMatched: 1, testEmail: adminUser.email },
                `Test email sent to ${adminUser.email}`
            );
        }

        let recipients: Array<{ _id: unknown; email: string; username: string; name?: string }> = [];

        if (data.audience === "single") {
            const rawTarget = (data.singleTarget || "").trim().replace(/^@/, "").toLowerCase();
            if (!rawTarget) {
                throw badRequest("Please enter a target email or @username", "TARGET_REQUIRED");
            }
            const singleUser = await UserModel.findOne({
                deletedAt: { $exists: false },
                $or: [{ email: rawTarget }, { username: rawTarget }],
            })
                .select("email username name")
                .lean();

            if (!singleUser) {
                throw notFound(`No active user found matching "${data.singleTarget}"`, "USER_NOT_FOUND");
            }
            recipients = [singleUser];
        } else {
            const filter = await getAudienceUserFilter(data.audience);
            recipients = await UserModel.find(filter)
                .sort({ createdAt: -1 })
                .limit(MAX_BATCH_RECIPIENTS)
                .select("email username name")
                .lean();
        }

        if (recipients.length === 0) {
            throw badRequest("No matching users found for this audience", "NO_RECIPIENTS");
        }

        let sent = 0;
        let failed = 0;

        for (const recipient of recipients) {
            try {
                const rendered = renderAdminCustomEmail({
                    subject: data.subject,
                    heading: data.heading,
                    body: data.body,
                    ctaLabel: data.ctaLabel,
                    ctaUrl: data.ctaUrl,
                    appUrl,
                    user: { username: recipient.username, name: recipient.name },
                });
                await sendEmail({ to: recipient.email, ...rendered });
                sent += 1;
            } catch (err) {
                console.error(`Admin email send failed for ${recipient.email}:`, err);
                failed += 1;
            }
        }

        await AuditLogModel.create({
            actorId: auth.userId,
            actorRole: auth.role,
            action: "admin.email_sent",
            targetType: "EmailCampaign",
            targetId: data.audience === "single" ? String(recipients[0]._id) : data.audience,
            after: {
                templateId: data.templateId || "custom",
                audience: data.audience,
                singleTarget: data.audience === "single" ? recipients[0].email : undefined,
                subject: data.subject,
                sent,
                failed,
            },
            ip: getClientIp(request),
        });

        return ok(
            { sent, failed, totalMatched: recipients.length },
            `Sent ${sent} email${sent === 1 ? "" : "s"}${failed > 0 ? ` (${failed} failed)` : ""}`
        );
    } catch (error) {
        return handleError(error);
    }
}
