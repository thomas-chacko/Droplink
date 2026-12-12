import { NextRequest } from "next/server";
import { ADMIN_ROLES } from "@/constants/enums";
import { requireAuth, requireRole } from "@/lib/auth/guards";
import { handleError } from "@/lib/errors";
import { ok } from "@/lib/response";
import { paginationSchema } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import AuditLogModel from "@/server/models/AuditLog";

export async function GET(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        requireRole(auth, ADMIN_ROLES);
        await connectDB();

        const sp = request.nextUrl.searchParams;
        const { page, limit } = paginationSchema.parse({
            page: sp.get("page") ?? 1,
            limit: sp.get("limit") ?? 30,
        });

        const filter: Record<string, unknown> = {};
        const action = sp.get("action")?.trim();
        const targetType = sp.get("targetType")?.trim();
        if (action) filter.action = action;
        if (targetType) filter.targetType = targetType;

        const skip = (page - 1) * limit;
        const [items, total] = await Promise.all([
            AuditLogModel.find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .populate("actorId", "username email role"),
            AuditLogModel.countDocuments(filter),
        ]);

        return ok(items, "Audit logs fetched successfully", {
            meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
        });
    } catch (error) {
        return handleError(error);
    }
}
