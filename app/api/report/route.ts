import { z } from "zod";
import { REPORT_REASONS } from "@/constants/enums";
import { getVisitorHash } from "@/lib/analytics";
import { handleError, notFound } from "@/lib/errors";
import { enforceRateLimit, getClientIp } from "@/lib/rate-limit";
import { ok } from "@/lib/response";
import { objectIdSchema, parseBody } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import ReportModel from "@/server/models/Report";
import UserModel from "@/server/models/User";

const reportSchema = z.object({
    username: z.string().trim().toLowerCase().min(1),
    linkId: objectIdSchema.optional(),
    reason: z.enum(REPORT_REASONS),
    details: z.string().trim().max(1000).optional(),
    reporterEmail: z.string().trim().toLowerCase().email().optional(),
});

export async function POST(request: Request) {
    try {
        const ip = getClientIp(request);
        await enforceRateLimit(
            { key: `report:${ip}`, limit: 10, windowSeconds: 3600 },
            "Too many reports submitted. Please try again later."
        );

        const data = await parseBody(request, reportSchema);
        await connectDB();

        const targetUser = await UserModel.findOne({
            username: data.username,
            deletedAt: { $exists: false },
        }).select("_id");

        if (!targetUser) {
            throw notFound("Profile not found", "NOT_FOUND");
        }

        const ua = request.headers.get("user-agent") ?? "";
        const report = await ReportModel.create({
            targetType: data.linkId ? "link" : "user",
            targetUserId: targetUser._id,
            ...(data.linkId ? { targetLinkId: data.linkId } : {}),
            reporterHash: getVisitorHash(ip, ua),
            reporterEmail: data.reporterEmail,
            reason: data.reason,
            details: data.details,
            status: "open",
        });

        return ok({ reportId: String(report._id) }, "Report submitted. Thank you for helping keep Droplink safe.", {
            status: 201,
        });
    } catch (error) {
        return handleError(error);
    }
}
