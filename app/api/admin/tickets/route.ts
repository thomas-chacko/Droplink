import { NextRequest } from "next/server";
import { ADMIN_ROLES, TICKET_PRIORITIES, TICKET_STATUSES } from "@/constants/enums";
import { requireAuth, requireRole } from "@/lib/auth/guards";
import { handleError } from "@/lib/errors";
import { ok } from "@/lib/response";
import { paginationSchema } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import SupportTicketModel from "@/server/models/SupportTicket";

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
        const priority = sp.get("priority");
        if (status && (TICKET_STATUSES as readonly string[]).includes(status)) filter.status = status;
        if (priority && (TICKET_PRIORITIES as readonly string[]).includes(priority)) filter.priority = priority;

        const skip = (page - 1) * limit;
        const [items, total] = await Promise.all([
            SupportTicketModel.find(filter)
                .sort({ updatedAt: -1, createdAt: -1 })
                .skip(skip)
                .limit(limit),
            SupportTicketModel.countDocuments(filter),
        ]);

        return ok(items, "Tickets fetched successfully", {
            meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
        });
    } catch (error) {
        return handleError(error);
    }
}
