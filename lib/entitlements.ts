import { FREE_MAX_LINKS, type PlanKey } from "@/constants/enums";
import connectDB from "@/server/db/connection";
import LinkModel from "@/server/models/Link";
import PlanModel from "@/server/models/Plan";
import UserModel from "@/server/models/User";
import type { PlanLimits } from "@/types/plan";

export interface UserEntitlementLike {
    _id: unknown;
    plan: PlanKey;
    planExpiresAt?: Date | null;
    trialEndsAt?: Date | null;
    limitOverrides?: Partial<PlanLimits> | null;
}

export type BooleanLimitFeature =
    | "canSchedule"
    | "canRemoveBranding"
    | "premiumThemes"
    | "apiAccess";

const FALLBACK_LIMITS: Record<PlanKey, PlanLimits> = {
    free: {
        maxLinks: FREE_MAX_LINKS,
        maxTeamSeats: 1,
        analyticsRetentionDays: 7,
        canSchedule: false,
        canRemoveBranding: false,
        premiumThemes: false,
        apiAccess: false,
    },
    pro: {
        maxLinks: -1,
        maxTeamSeats: 1,
        analyticsRetentionDays: 90,
        canSchedule: true,
        canRemoveBranding: true,
        premiumThemes: true,
        apiAccess: false,
    },
    business: {
        maxLinks: -1,
        maxTeamSeats: 5,
        analyticsRetentionDays: 365,
        canSchedule: true,
        canRemoveBranding: true,
        premiumThemes: true,
        apiAccess: true,
    },
};

export function getEffectivePlanKey(user: Pick<UserEntitlementLike, "plan" | "planExpiresAt" | "trialEndsAt">): PlanKey {
    if (user.plan === "free") {
        return "free";
    }

    const now = new Date();
    const hasActiveTrial = Boolean(user.trialEndsAt && user.trialEndsAt > now);
    const hasExpiredPlan = Boolean(user.planExpiresAt && user.planExpiresAt <= now);

    if (hasExpiredPlan && !hasActiveTrial) {
        return "free";
    }

    return user.plan;
}

export async function getLimits(user: UserEntitlementLike): Promise<PlanLimits> {
    await connectDB();

    const planKey = getEffectivePlanKey(user);
    const planDoc = await PlanModel.findOne({ key: planKey }).select("limits").lean() as {
        limits?: Partial<PlanLimits>;
    } | null;

    const baseLimits: PlanLimits = {
        ...FALLBACK_LIMITS[planKey],
        ...(planDoc?.limits ?? {}),
    };

    const overrides = user.limitOverrides ?? {};
    const merged: PlanLimits = { ...baseLimits };

    for (const key of Object.keys(baseLimits) as (keyof PlanLimits)[]) {
        const val = overrides[key];
        if (val !== undefined && val !== null) {
            (merged as unknown as Record<string, unknown>)[key] = val;
        }
    }

    return merged;
}

export async function canCreateLink(user: UserEntitlementLike): Promise<{
    allowed: boolean;
    current: number;
    max: number;
}> {
    const limits = await getLimits(user);
    const current = await LinkModel.countDocuments({
        userId: user._id,
        isArchived: { $ne: true },
    });

    if (limits.maxLinks === -1) {
        return { allowed: true, current, max: -1 };
    }

    return {
        allowed: current < limits.maxLinks,
        current,
        max: limits.maxLinks,
    };
}

export async function canUseFeature(
    user: UserEntitlementLike,
    feature: BooleanLimitFeature
): Promise<boolean> {
    const limits = await getLimits(user);
    return Boolean(limits[feature]);
}

/**
 * When a user is downgraded (or their trial/plan expires), keep the oldest-ordered links active
 * up to `maxLinks` and deactivate extras without deleting anything.
 * Saved Pro preferences (theme, hideBranding) are preserved in MongoDB and gated at render time.
 */
export async function enforceDowngradeLimits(userId: string) {
    await connectDB();

    const user = await UserModel.findById(userId).select("plan planExpiresAt trialEndsAt limitOverrides");
    if (!user) return;

    const limits = await getLimits(user);

    if (limits.maxLinks !== -1) {
        const activeLinks = await LinkModel.find({
            userId: user._id,
            isActive: true,
            isArchived: { $ne: true },
        })
            .sort({ order: 1, createdAt: 1 })
            .select("_id");

        if (activeLinks.length > limits.maxLinks) {
            const extraIds = activeLinks.slice(limits.maxLinks).map((l) => l._id);
            await LinkModel.updateMany({ _id: { $in: extraIds } }, { $set: { isActive: false } });
        }
    }
}

/**
 * Lazily moves an expired paid/trial user back to `free` if the scheduled cron hasn't run yet.
 */
export async function downgradeIfExpired(user: UserEntitlementLike): Promise<boolean> {
    if (user.plan === "free" || getEffectivePlanKey(user) !== "free") {
        return false;
    }

    await connectDB();
    const res = await UserModel.updateOne(
        { _id: user._id, plan: { $ne: "free" } },
        { $set: { plan: "free" }, $unset: { planExpiresAt: 1 } }
    );

    user.plan = "free";
    user.planExpiresAt = null;

    if (res.modifiedCount > 0) {
        await enforceDowngradeLimits(String(user._id));
    }

    return true;
}
