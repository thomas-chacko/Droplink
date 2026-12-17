import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { getEffectivePlanKey } from "@/lib/entitlements";
import { forbidden, handleError, notFound } from "@/lib/errors";
import { getFeatureGates, isBackgroundEffectPro, isButtonStylePro } from "@/lib/feature-gates";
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

        const [user, featureGates] = await Promise.all([
            UserModel.findById(auth.userId).select(
                "plan planExpiresAt trialEndsAt limitOverrides deletedAt"
            ),
            getFeatureGates(),
        ]);
        if (!user || user.deletedAt) {
            throw notFound("User not found", "NOT_FOUND");
        }

        const isProUser = getEffectivePlanKey(user) !== "free";
        const needsProImage =
            (data.bgStyle === "image" || Boolean(data.backgroundImage)) &&
            featureGates.features.customBackgroundImage === "pro";
        const needsProGradient =
            Boolean(data.gradient) &&
            !isFreeGradientPreset(data.gradient) &&
            featureGates.features.customGradients === "pro";
        const needsProEffect = isBackgroundEffectPro(featureGates, data.backgroundEffect);
        const needsProButton = isButtonStylePro(featureGates, data.buttonStyle);

        if (!isProUser && (needsProImage || needsProGradient || needsProEffect || needsProButton)) {
            throw forbidden(
                "This theme customization requires a Pro plan",
                "PLAN_LIMIT_THEMES"
            );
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
