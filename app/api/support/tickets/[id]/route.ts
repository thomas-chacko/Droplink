import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth/guards";
import { handleError, notFound } from "@/lib/errors";
import { ok } from "@/lib/response";
import { objectIdSchema, parseBody } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import SupportTicketModel from "@/server/models/SupportTicket";

type Params = Promise<{ id: string }>;

const replySchema = z.object({
    message: z.string().trim().min(1, "Reply message is required").max(5000),
});

export async function GET(request: NextRequest, { params }: { params: Params }) {
    try {
        const auth = await requireAuth(request);
        const id = objectIdSchema.parse((await params).id);
        await connectDB();

        const ticket = await SupportTicketModel.findOne({ _id: id, userId: auth.userId });
        if (!ticket) throw notFound("Ticket not found", "NOT_FOUND");

        return ok(ticket, "Ticket fetched successfully");
    } catch (error) {
        return handleError(error);
    }
}

export async function POST(request: NextRequest, { params }: { params: Params }) {
    try {
        const auth = await requireAuth(request);
        const id = objectIdSchema.parse((await params).id);
        const { message } = await parseBody(request, replySchema);
        await connectDB();

        const now = new Date();
        const updated = await SupportTicketModel.findOneAndUpdate(
            { _id: id, userId: auth.userId },
            {
                $push: {
                    replies: { authorType: "user", authorId: auth.userId, message, createdAt: now },
                },
                $set: { status: "open", lastReplyAt: now },
            },
            { new: true }
        );

        if (!updated) throw notFound("Ticket not found", "NOT_FOUND");

        return ok(updated, "Reply added");
    } catch (error) {
        return handleError(error);
    }
}
