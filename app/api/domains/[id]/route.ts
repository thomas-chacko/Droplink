import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { handleError, notFound } from "@/lib/errors";
import { ok } from "@/lib/response";
import { objectIdSchema } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import DomainModel from "@/server/models/Domain";
import UserModel from "@/server/models/User";

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const auth = await requireAuth(request);
        const id = objectIdSchema.parse((await params).id);
        await connectDB();

        const deleted = await DomainModel.findOneAndDelete({ _id: id, userId: auth.userId });
        if (!deleted) {
            throw notFound("Domain not found", "NOT_FOUND");
        }

        await UserModel.updateOne(
            { _id: auth.userId, "settings.customDomain": deleted.hostname },
            { $unset: { "settings.customDomain": 1 }, $set: { "settings.customDomainVerified": false } }
        );

        return ok(null, "Domain removed");
    } catch (error) {
        return handleError(error);
    }
}
