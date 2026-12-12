import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { handleError, notFound } from "@/lib/errors";
import { ok } from "@/lib/response";
import { objectIdSchema } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import LinkModel from "@/server/models/Link";

type Params = Promise<{ id: string }>;

export async function PATCH(request: NextRequest, { params }: { params: Params }) {
    try {
        const auth = await requireAuth(request);
        const id = objectIdSchema.parse((await params).id);
        await connectDB();

        const link = await LinkModel.findOne({ _id: id, userId: auth.userId });
        if (!link) {
            throw notFound("Link not found", "NOT_FOUND");
        }

        link.isActive = !link.isActive;
        await link.save();

        return ok(link, "Link toggled successfully");
    } catch (error) {
        return handleError(error);
    }
}
