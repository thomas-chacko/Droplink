import { NextRequest } from "next/server";
import { z } from "zod";
import { ADMIN_ROLES, REPORT_STATUSES } from "@/constants/enums";
import { writeAuditLog } from "@/lib/audit";
import { requireAuth, requireRole } from "@/lib/auth/guards";
import { handleError, notFound } from "@/lib/errors";
import { ok } from "@/lib/response";
import { objectIdSchema, parseBody } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import ReportModel from "@/server/models/Report";

const updateReportSchema = z.object({
    status: z.enum(REPORT_STATUSES),
    resolutionNote: z.string().trim().max(1000).optional(),
});

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const auth = await requireAuth(request);
        requireRole(auth, ADMIN_ROLES);
        const id = objectIdSchema.parse((await params).id);
        const data = await parseBody(request, updateReportSchema);
        await connectDB();

        const existing = await ReportModel.findById(id).select("status resolutionNote");
        if (!existing) {
            throw notFound("Report not found", "NOT_FOUND");
        }

        const before = { status: existing.status, resolutionNote: existing.resolutionNote };
        const isTerminal = data.status === "resolved" || data.status === "dismissed";

        const updated = await ReportModel.findByIdAndUpdate(
            id,
            {
                $set: {
                    status: data.status,
                    ...(data.resolutionNote !== undefined ? { resolutionNote: data.resolutionNote } : {}),
                    ...(isTerminal ? { resolvedBy: auth.userId, resolvedAt: new Date() } : {}),
                },
            },
            { new: true }
        );

        await writeAuditLog({
            auth,
            request,
            action: "report.update",
            targetType: "report",
            targetId: id,
            before,
            after: data,
        });

        return ok(updated, "Report updated successfully");
    } catch (error) {
        return handleError(error);
    }
}
