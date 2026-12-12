import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { canUseFeature } from "@/lib/entitlements";
import { forbidden, handleError, notFound } from "@/lib/errors";
import { ok } from "@/lib/response";
import { isFreeGradientPreset } from "@/lib/theme-presets";
import { parseBody } from "@/lib/validators/common";
import { themeSchema } from "@/lib/validators/user";
import connectDB from "@/server/db/connection";
import UserModel from "@/server/models/User";

export async function PUT(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        const data = await parseBody(request, themeSchema);
        await connectDB();

        const user = await UserModel.findById(auth.userId).select(
            "plan planExpiresAt trialEndsAt limitOverrides deletedAt"
        );
        if (!user || user.deletedAt) {
            throw notFound("User not found", "NOT_FOUND");
        }

        const needsPremiumTheme =
            data.bgStyle === "image" ||
            Boolean(data.backgroundImage) ||
            (Boolean(data.gradient) && !isFreeGradientPreset(data.gradient));

        if (needsPremiumTheme) {
            const canPremium = await canUseFeature(user, "premiumThemes");
            if (!canPremium) {
                throw forbidden(
                    "Custom gradients and background images require a Pro or Business plan",
                    "PLAN_LIMIT_THEMES"
                );
            }
        }

        const updatedUser = await UserModel.findByIdAndUpdate(
            auth.userId,
            { $set: { theme: data } },
            { new: true, runValidators: true }
        ).select("theme");

        if (!updatedUser) {
            throw notFound("User not found", "NOT_FOUND");
        }

        return ok(updatedUser.theme, "Theme updated successfully");
    } catch (error) {
        return handleError(error);
    }
}
