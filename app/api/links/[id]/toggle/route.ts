import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { getLimits } from "@/lib/entitlements";
import { AppError, handleError, notFound, unauthorized } from "@/lib/errors";
import { ok } from "@/lib/response";
import { objectIdSchema } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import LinkModel from "@/server/models/Link";
import UserModel from "@/server/models/User";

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

        if (!link.isActive) {
            const user = await UserModel.findById(auth.userId).select("plan planExpiresAt trialEndsAt limitOverrides");
            if (!user) throw unauthorized("Unauthorized", "UNAUTHORIZED");
            const limits = await getLimits(user);
            if (limits.maxLinks !== -1) {
                const activeCount = await LinkModel.countDocuments({
                    userId: auth.userId,
                    isActive: true,
                    isArchived: { $ne: true },
                });
                if (activeCount >= limits.maxLinks) {
                    throw new AppError(
                        `Active link limit reached (${activeCount} of ${limits.maxLinks}). Upgrade or deactivate another link first.`,
                        403,
                        "PLAN_LIMIT_LINKS"
                    );
                }
            }
        }

        link.isActive = !link.isActive;
        await link.save();

        return ok(link, "Link toggled successfully");
    } catch (error) {
        return handleError(error);
    }
}
