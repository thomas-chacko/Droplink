import { NextRequest } from "next/server";
import { z } from "zod";
import { ADMIN_ROLES, TICKET_PRIORITIES, TICKET_STATUSES } from "@/constants/enums";
import { writeAuditLog } from "@/lib/audit";
import { requireAuth, requireRole } from "@/lib/auth/guards";
import { handleError, notFound } from "@/lib/errors";
import { ok } from "@/lib/response";
import { objectIdSchema, parseBody } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import SupportTicketModel from "@/server/models/SupportTicket";

type Params = Promise<{ id: string }>;

const updateTicketSchema = z
    .object({
        status: z.enum(TICKET_STATUSES),
        priority: z.enum(TICKET_PRIORITIES),
    })
    .partial();

const adminReplySchema = z.object({
    message: z.string().trim().min(1).max(5000),
    status: z.enum(TICKET_STATUSES).optional(),
});

export async function GET(request: NextRequest, { params }: { params: Params }) {
    try {
        const auth = await requireAuth(request);
        requireRole(auth, ADMIN_ROLES);
        const id = objectIdSchema.parse((await params).id);
        await connectDB();

        const ticket = await SupportTicketModel.findById(id);
        if (!ticket) throw notFound("Ticket not found", "NOT_FOUND");
        return ok(ticket, "Ticket fetched successfully");
    } catch (error) {
        return handleError(error);
    }
}

export async function PUT(request: NextRequest, { params }: { params: Params }) {
    try {
        const auth = await requireAuth(request);
        requireRole(auth, ADMIN_ROLES);
        const id = objectIdSchema.parse((await params).id);
        const data = await parseBody(request, updateTicketSchema);
        await connectDB();

        const existing = await SupportTicketModel.findById(id).select("status priority");
        if (!existing) throw notFound("Ticket not found", "NOT_FOUND");

        const updated = await SupportTicketModel.findByIdAndUpdate(id, { $set: data }, { new: true });

        await writeAuditLog({
            auth,
            request,
            action: "ticket.update",
            targetType: "ticket",
            targetId: id,
            before: { status: existing.status, priority: existing.priority },
            after: data,
        });

        return ok(updated, "Ticket updated");
    } catch (error) {
        return handleError(error);
    }
}

export async function POST(request: NextRequest, { params }: { params: Params }) {
    try {
        const auth = await requireAuth(request);
        requireRole(auth, ADMIN_ROLES);
        const id = objectIdSchema.parse((await params).id);
        const { message, status } = await parseBody(request, adminReplySchema);
        await connectDB();

        const now = new Date();
        const updated = await SupportTicketModel.findByIdAndUpdate(
            id,
            {
                $push: {
                    replies: { authorType: "admin", authorId: auth.userId, message, createdAt: now },
                },
                $set: {
                    lastReplyAt: now,
                    status: status ?? "pending",
                },
            },
            { new: true }
        );
        if (!updated) throw notFound("Ticket not found", "NOT_FOUND");

        await writeAuditLog({
            auth,
            request,
            action: "ticket.reply",
            targetType: "ticket",
            targetId: id,
            after: { status: updated.status },
        });

        return ok(updated, "Reply sent");
    } catch (error) {
        return handleError(error);
    }
}
