import { z } from "zod";
import { handleError } from "@/lib/errors";
import { enforceRateLimit, getClientIp } from "@/lib/rate-limit";
import { ok } from "@/lib/response";
import { parseBody } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import SupportTicketModel from "@/server/models/SupportTicket";

const contactSchema = z.object({
    name: z.string().trim().min(1, "Name is required").max(100),
    email: z.string().trim().toLowerCase().email("Valid email is required").max(254),
    subject: z.string().trim().min(2, "Subject is required").max(200),
    message: z.string().trim().min(10, "Message must be at least 10 characters").max(5000),
});

export async function POST(request: Request) {
    try {
        const ip = getClientIp(request);
        await enforceRateLimit(
            { key: `contact:${ip}`, limit: 5, windowSeconds: 3600 },
            "Too many contact requests. Please try again later."
        );

        const data = await parseBody(request, contactSchema);
        await connectDB();

        const ticket = await SupportTicketModel.create({
            name: data.name,
            email: data.email,
            subject: data.subject,
            message: data.message,
            status: "open",
            priority: "normal",
        });

        return ok({ ticketId: String(ticket._id) }, "Message received. We'll get back to you soon.", {
            status: 201,
        });
    } catch (error) {
        return handleError(error);
    }
}
