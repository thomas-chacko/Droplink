import { NextRequest } from "next/server";
import { ADMIN_ROLES, REPORT_STATUSES } from "@/constants/enums";
import { requireAuth, requireRole } from "@/lib/auth/guards";
import { handleError } from "@/lib/errors";
import { ok } from "@/lib/response";
import { paginationSchema } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import ReportModel from "@/server/models/Report";

export async function GET(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        requireRole(auth, ADMIN_ROLES);
        await connectDB();

        const sp = request.nextUrl.searchParams;
        const { page, limit } = paginationSchema.parse({
            page: sp.get("page") ?? 1,
            limit: sp.get("limit") ?? 20,
        });

        const filter: Record<string, unknown> = {};
        const status = sp.get("status");
        if (status && (REPORT_STATUSES as readonly string[]).includes(status)) {
            filter.status = status;
        }

        const skip = (page - 1) * limit;
        const [items, total] = await Promise.all([
            ReportModel.find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .populate("targetUserId", "username email status")
                .populate("targetLinkId", "title url isFlagged"),
            ReportModel.countDocuments(filter),
        ]);

        return ok(items, "Reports fetched successfully", {
            meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
        });
    } catch (error) {
        return handleError(error);
    }
}
