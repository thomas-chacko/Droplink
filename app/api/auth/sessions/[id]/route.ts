import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { handleError, notFound } from "@/lib/errors";
import { ok } from "@/lib/response";
import { objectIdSchema } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import RefreshTokenModel from "@/server/models/RefreshToken";

type Params = Promise<{ id: string }>;

export async function DELETE(request: NextRequest, { params }: { params: Params }) {
    try {
        const auth = await requireAuth(request);
        const { id: rawId } = await params;
        const id = objectIdSchema.parse(rawId);

        await connectDB();

        const session = await RefreshTokenModel.findOneAndUpdate(
            { _id: id, userId: auth.userId, revokedAt: { $exists: false } },
            { $set: { revokedAt: new Date() } },
            { new: true }
        );

        if (!session) {
            throw notFound("Session not found", "NOT_FOUND");
        }

        return ok(null, "Session revoked");
    } catch (error) {
        return handleError(error);
    }
}
