import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { canCreateLink, canUseFeature } from "@/lib/entitlements";
import { AppError, forbidden, handleError, unauthorized } from "@/lib/errors";
import { ok } from "@/lib/response";
import { parseBody } from "@/lib/validators/common";
import { createLinkSchema } from "@/lib/validators/link";
import connectDB from "@/server/db/connection";
import LinkModel from "@/server/models/Link";
import UserModel from "@/server/models/User";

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

        const user = await UserModel.findById(auth.userId).select("plan planExpiresAt trialEndsAt limitOverrides");
        if (!user) {
            throw unauthorized("Unauthorized", "UNAUTHORIZED");
        }

        const linkAllowance = await canCreateLink(user);
        if (!linkAllowance.allowed) {
            throw new AppError(
                `Link limit reached (${linkAllowance.current} of ${linkAllowance.max}). Upgrade your plan to add more links.`,
                403,
                "PLAN_LIMIT_LINKS"
            );
        }

        if (data.scheduledStart || data.scheduledEnd) {
            const canSchedule = await canUseFeature(user, "canSchedule");
            if (!canSchedule) {
                throw forbidden("Link scheduling requires a Pro or Business plan", "PLAN_LIMIT_SCHEDULE");
            }
        }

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
