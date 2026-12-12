import { NextRequest } from "next/server";
import { z } from "zod";
import { TICKET_PRIORITIES } from "@/constants/enums";
import { requireAuth } from "@/lib/auth/guards";
import { handleError, unauthorized } from "@/lib/errors";
import { ok } from "@/lib/response";
import { parseBody } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import SupportTicketModel from "@/server/models/SupportTicket";
import UserModel from "@/server/models/User";

const createTicketSchema = z.object({
    subject: z.string().trim().min(2, "Subject is required").max(200),
    message: z.string().trim().min(5, "Message must be at least 5 characters").max(5000),
    priority: z.enum(TICKET_PRIORITIES).default("normal"),
});

export async function GET(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        await connectDB();

        const tickets = await SupportTicketModel.find({ userId: auth.userId }).sort({
            updatedAt: -1,
            createdAt: -1,
        });
        return ok(tickets, "Tickets fetched successfully");
    } catch (error) {
        return handleError(error);
    }
}

export async function POST(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        const data = await parseBody(request, createTicketSchema);
        await connectDB();

        const user = await UserModel.findById(auth.userId).select("email name username");
        if (!user) throw unauthorized("Unauthorized", "UNAUTHORIZED");

        const ticket = await SupportTicketModel.create({
            userId: auth.userId,
            email: user.email,
            name: user.name || user.username,
            subject: data.subject,
            message: data.message,
            priority: data.priority,
            status: "open",
        });

        return ok(ticket, "Support ticket created", { status: 201 });
    } catch (error) {
        return handleError(error);
    }
}
