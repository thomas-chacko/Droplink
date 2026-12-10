import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { handleError, notFound } from "@/lib/errors";
import { ok } from "@/lib/response";
import { objectIdSchema, parseBody } from "@/lib/validators/common";
import { updateLinkSchema } from "@/lib/validators/link";
import connectDB from "@/server/db/connection";
import LinkModel from "@/server/models/Link";

type Params = Promise<{ id: string }>;

// Every query filters by owner, so another user's link looks the same as a missing one.
export async function GET(request: NextRequest, { params }: { params: Params }) {
    try {
        const auth = await requireAuth(request);
        const id = objectIdSchema.parse((await params).id);
        await connectDB();

        const link = await LinkModel.findOne({ _id: id, userId: auth.userId });
        if (!link) {
            throw notFound("Link not found", "NOT_FOUND");
        }

        return ok(link, "Link fetched successfully");
    } catch (error) {
        return handleError(error);
    }
}

export async function PUT(request: NextRequest, { params }: { params: Params }) {
    try {
        const auth = await requireAuth(request);
        const id = objectIdSchema.parse((await params).id);
        const data = await parseBody(request, updateLinkSchema);
        await connectDB();

        const updatedLink = await LinkModel.findOneAndUpdate(
            { _id: id, userId: auth.userId },
            { $set: data },
            { new: true, runValidators: true }
        );
        if (!updatedLink) {
            throw notFound("Link not found", "NOT_FOUND");
        }

        return ok(updatedLink, "Link updated successfully");
    } catch (error) {
        return handleError(error);
    }
}

export async function DELETE(request: NextRequest, { params }: { params: Params }) {
    try {
        const auth = await requireAuth(request);
        const id = objectIdSchema.parse((await params).id);
        await connectDB();

        const deletedLink = await LinkModel.findOneAndDelete({ _id: id, userId: auth.userId });
        if (!deletedLink) {
            throw notFound("Link not found", "NOT_FOUND");
        }

        return ok(null, "Link deleted successfully");
    } catch (error) {
        return handleError(error);
    }
}