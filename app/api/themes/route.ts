import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { canUseFeature } from "@/lib/entitlements";
import { handleError, unauthorized } from "@/lib/errors";
import { ok } from "@/lib/response";
import connectDB from "@/server/db/connection";
import ThemeModel from "@/server/models/Theme";
import UserModel from "@/server/models/User";

export async function GET(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        await connectDB();

        const user = await UserModel.findById(auth.userId).select("plan planExpiresAt trialEndsAt limitOverrides");
        if (!user) throw unauthorized("Unauthorized", "UNAUTHORIZED");

        const [canPremium, themes] = await Promise.all([
            canUseFeature(user, "premiumThemes"),
            ThemeModel.find({ isActive: true }).sort({ sortOrder: 1, createdAt: 1 }).lean() as unknown as Array<{
                _id: unknown;
                name: string;
                slug: string;
                previewImage?: string;
                config: Record<string, unknown>;
                isPremium: boolean;
            }>,
        ]);

        const items = themes.map((t) => ({
            ...t,
            _id: String(t._id),
            locked: Boolean(t.isPremium && !canPremium),
        }));

        return ok(items, "Themes fetched successfully");
    } catch (error) {
        return handleError(error);
    }
}
