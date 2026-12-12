import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { handleError } from "@/lib/errors";
import { ok } from "@/lib/response";
import { parseBody } from "@/lib/validators/common";
import { reorderLinksSchema } from "@/lib/validators/link";
import connectDB from "@/server/db/connection";
import LinkModel from "@/server/models/Link";

export async function PUT(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        const { items } = await parseBody(request, reorderLinksSchema);
        await connectDB();

        await LinkModel.bulkWrite(
            items.map((item) => ({
                updateOne: {
                    filter: { _id: item.id, userId: auth.userId },
                    update: { $set: { order: item.order } },
                },
            }))
        );

        return ok(null, "Links reordered successfully");
    } catch (error) {
        return handleError(error);
    }
}
