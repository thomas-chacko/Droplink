import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { enforceDowngradeLimits, getLimits } from "@/lib/entitlements";
import { conflict, handleError, notFound } from "@/lib/errors";
import { ok } from "@/lib/response";
import { toAuthUser } from "@/lib/users/serialize";
import connectDB from "@/server/db/connection";
import LinkModel from "@/server/models/Link";
import UserModel from "@/server/models/User";

export async function POST(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        await connectDB();

        const user = await UserModel.findById(auth.userId);
        if (!user || user.deletedAt) {
            throw notFound("User not found", "NOT_FOUND");
        }

        if (user.plan === "free") {
            throw conflict("Your account is already on the Free plan", "ALREADY_FREE");
        }

        // Preserve trialEndsAt so a deactivated trial cannot be claimed a second time.
        const updatedUser = await UserModel.findByIdAndUpdate(
            user._id,
            {
                $set: {
                    plan: "free",
                    planExpiresAt: null,
                },
            },
            { new: true }
        );

        const targetUser = updatedUser ?? user;
        await enforceDowngradeLimits(auth.userId);
        const [limits, linkCount] = await Promise.all([
            getLimits(targetUser),
            LinkModel.countDocuments({ userId: targetUser._id, isArchived: { $ne: true } }),
        ]);

        return ok(
            {
                user: {
                    ...toAuthUser(targetUser),
                    plan: "free" as const,
                    isPremium: false,
                    trialEndsAt: targetUser.trialEndsAt ?? null,
                    planExpiresAt: null,
                    limits,
                    usage: { links: linkCount },
                },
            },
            "Plan deactivated. Your account is now on the Free plan."
        );
    } catch (error) {
        return handleError(error);
    }
}
