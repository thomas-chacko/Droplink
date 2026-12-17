import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { handleError, notFound } from "@/lib/errors";
import { ok } from "@/lib/response";
import { objectIdSchema } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import SavedThemeTemplateModel from "@/server/models/SavedThemeTemplate";

export async function DELETE(
    request: NextRequest,
    context: { params: Promise<{ id: string }> }
) {
    try {
        const auth = await requireAuth(request);
        const { id } = await context.params;
        const parsedId = objectIdSchema.parse(id);

        await connectDB();
        const deleted = await SavedThemeTemplateModel.findOneAndDelete({
            _id: parsedId,
            userId: auth.userId,
        });

        if (!deleted) {
            throw notFound("Saved template not found", "NOT_FOUND");
        }

        return ok({ id: parsedId }, "Template deleted");
    } catch (error) {
        return handleError(error);
    }
}
