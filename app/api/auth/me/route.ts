import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { clearAuthCookies, SESSION_COOKIE } from "@/lib/auth/session";
import { downgradeIfExpired, getEffectivePlanKey, getLimits } from "@/lib/entitlements";
import { handleError, unauthorized } from "@/lib/errors";
import { toAuthUser } from "@/lib/users/serialize";
import LinkModel from "@/server/models/Link";
import UserModel from "@/server/models/User";

export async function GET(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        const user = await UserModel.findById(auth.userId);
        if (!user) {
            throw unauthorized("Unauthorized", "UNAUTHORIZED");
        }

        await downgradeIfExpired(user);

        const [limits, linkCount] = await Promise.all([
            getLimits(user),
            LinkModel.countDocuments({ userId: user._id, isArchived: { $ne: true } }),
        ]);

        const effectivePlan = getEffectivePlanKey(user);

        return NextResponse.json({
            success: true,
            message: "Session is valid",
            user: {
                ...toAuthUser(user),
                plan: effectivePlan,
                isPremium: effectivePlan !== "free",
                trialEndsAt: user.trialEndsAt ?? null,
                planExpiresAt: user.planExpiresAt ?? null,
                limits,
                usage: {
                    links: linkCount,
                },
            },
        });
    } catch (error) {
        const response = handleError(error);
        // On 403 (blocked account) drop both cookies; on 401 only drop the stale access cookie so /api/auth/refresh can still run.
        if (response.status === 403) {
            return clearAuthCookies(response);
        }
        if (response.status === 401) {
            response.cookies.set(SESSION_COOKIE, "", {
                httpOnly: true,
                sameSite: "lax",
                secure: process.env.NODE_ENV === "production",
                path: "/",
                maxAge: 0,
            });
        }
        return response;
    }
}
