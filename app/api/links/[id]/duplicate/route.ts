import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { canCreateLink } from "@/lib/entitlements";
import { AppError, handleError, notFound, unauthorized } from "@/lib/errors";
import { ok } from "@/lib/response";
import { objectIdSchema } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import LinkModel from "@/server/models/Link";
import UserModel from "@/server/models/User";

type Params = Promise<{ id: string }>;

export async function POST(request: NextRequest, { params }: { params: Params }) {
    try {
        const auth = await requireAuth(request);
        const id = objectIdSchema.parse((await params).id);
        await connectDB();

        const user = await UserModel.findById(auth.userId).select("plan planExpiresAt trialEndsAt limitOverrides");
        if (!user) throw unauthorized("Unauthorized", "UNAUTHORIZED");

        const linkAllowance = await canCreateLink(user);
        if (!linkAllowance.allowed) {
            throw new AppError(
                `Link limit reached (${linkAllowance.current} of ${linkAllowance.max}). Upgrade your plan to add more links.`,
                403,
                "PLAN_LIMIT_LINKS"
            );
        }

        const original = await LinkModel.findOne({ _id: id, userId: auth.userId });
        if (!original) {
            throw notFound("Link not found", "NOT_FOUND");
        }

        const lastLink = await LinkModel.findOne({ userId: auth.userId })
            .sort({ order: -1 })
            .select("order");

        const copyTitle = `${original.title} (Copy)`.slice(0, 100);
        const duplicate = await LinkModel.create({
            userId: auth.userId,
            title: copyTitle,
            url: original.url,
            description: original.description,
            icon: original.icon,
            type: original.type,
            thumbnail: original.thumbnail,
            scheduledStart: original.scheduledStart,
            scheduledEnd: original.scheduledEnd,
            isActive: original.isActive,
            order: lastLink ? lastLink.order + 1 : 0,
        });

        return ok(duplicate, "Link duplicated successfully", { status: 201 });
    } catch (error) {
        return handleError(error);
    }
}
