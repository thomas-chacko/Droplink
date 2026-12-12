import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { handleError } from "@/lib/errors";
import { ok } from "@/lib/response";
import { parseBody } from "@/lib/validators/common";
import { createLinkSchema } from "@/lib/validators/link";
import connectDB from "@/server/db/connection";
import LinkModel from "@/server/models/Link";

export async function GET(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        await connectDB();

        const links = await LinkModel.find({ userId: auth.userId, isArchived: { $ne: true } }).sort({
            order: 1,
            createdAt: 1,
        });

        return ok(links, "Links fetched successfully");
    } catch (error) {
        return handleError(error);
    }
}

export async function POST(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        const data = await parseBody(request, createLinkSchema);
        await connectDB();

        // Auto-calculate order if not provided
        let order = data.order;
        if (order === undefined) {
            const lastLink = await LinkModel.findOne({ userId: auth.userId })
                .sort({ order: -1 })
                .select("order");
            order = lastLink ? lastLink.order + 1 : 0;
        }

        const link = await LinkModel.create({ ...data, userId: auth.userId, order });

        return ok(link, "Link created successfully", { status: 201 });
    } catch (error) {
        return handleError(error);
    }
}
