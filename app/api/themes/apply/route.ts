import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth/guards";
import { canUseFeature } from "@/lib/entitlements";
import { forbidden, handleError, notFound, unauthorized } from "@/lib/errors";
import { ok } from "@/lib/response";
import { objectIdSchema, parseBody } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import ThemeModel from "@/server/models/Theme";
import UserModel from "@/server/models/User";

const applyThemeSchema = z.object({
    themeId: objectIdSchema,
});

export async function POST(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        const { themeId } = await parseBody(request, applyThemeSchema);
        await connectDB();

        const [user, theme] = await Promise.all([
            UserModel.findById(auth.userId).select("plan planExpiresAt trialEndsAt limitOverrides"),
            ThemeModel.findOne({ _id: themeId, isActive: true }),
        ]);

        if (!user) throw unauthorized("Unauthorized", "UNAUTHORIZED");
        if (!theme) throw notFound("Theme not found", "NOT_FOUND");

        if (theme.isPremium) {
            const allowed = await canUseFeature(user, "premiumThemes");
            if (!allowed) {
                throw forbidden("This theme requires a Pro or Business plan", "PLAN_LIMIT_THEMES");
            }
        }

        const updated = await UserModel.findByIdAndUpdate(
            auth.userId,
            { $set: { theme: theme.config } },
            { new: true }
        ).select("theme");

        return ok(updated?.theme, `Applied "${theme.name}" theme`);
    } catch (error) {
        return handleError(error);
    }
}
