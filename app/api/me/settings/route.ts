import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { canUseFeature } from "@/lib/entitlements";
import { forbidden, handleError, notFound } from "@/lib/errors";
import { ok } from "@/lib/response";
import { parseBody } from "@/lib/validators/common";
import { settingsSchema } from "@/lib/validators/user";
import connectDB from "@/server/db/connection";
import UserModel from "@/server/models/User";

export async function PUT(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        const data = await parseBody(request, settingsSchema);
        await connectDB();

        const existing = await UserModel.findById(auth.userId).select(
            "emailVerified deletedAt plan planExpiresAt trialEndsAt limitOverrides"
        );
        if (!existing || existing.deletedAt) {
            throw notFound("User not found", "NOT_FOUND");
        }

        if (data.isPublic === true && !existing.emailVerified) {
            throw forbidden("Please verify your email before making your profile public", "EMAIL_NOT_VERIFIED");
        }

        if (data.hideBranding === true) {
            const canRemove = await canUseFeature(existing, "canRemoveBranding");
            if (!canRemove) {
                throw forbidden("Removing Droplink branding requires a Pro or Business plan", "PLAN_LIMIT_BRANDING");
            }
        }

        const $set: Record<string, unknown> = {};
        for (const [key, value] of Object.entries(data)) {
            $set[`settings.${key}`] = value;
        }

        const updatedUser = await UserModel.findByIdAndUpdate(
            auth.userId,
            { $set },
            { new: true, runValidators: true }
        ).select("settings");

        if (!updatedUser) {
            throw notFound("User not found", "NOT_FOUND");
        }

        return ok(updatedUser.settings, "Settings updated successfully");
    } catch (error) {
        return handleError(error);
    }
}
