import type { AdminEmailAudience } from "@/lib/admin-emails";
import LinkModel from "@/server/models/Link";
import UserModel from "@/server/models/User";

const DAY_MS = 24 * 60 * 60 * 1000;

const BASE_ACTIVE_FILTER: Record<string, unknown> = {
    deletedAt: { $exists: false },
    status: "active",
};

export async function getAudienceUserFilter(
    audience: Exclude<AdminEmailAudience, "single">
): Promise<Record<string, unknown>> {
    const now = Date.now();

    switch (audience) {
        case "inactive_7d": {
            const cutoff = new Date(now - 7 * DAY_MS);
            return {
                ...BASE_ACTIVE_FILTER,
                $or: [{ lastLoginAt: { $lte: cutoff } }, { lastLoginAt: { $exists: false }, createdAt: { $lte: cutoff } }],
            };
        }
        case "inactive_14d": {
            const cutoff = new Date(now - 14 * DAY_MS);
            return {
                ...BASE_ACTIVE_FILTER,
                $or: [{ lastLoginAt: { $lte: cutoff } }, { lastLoginAt: { $exists: false }, createdAt: { $lte: cutoff } }],
            };
        }
        case "inactive_30d": {
            const cutoff = new Date(now - 30 * DAY_MS);
            return {
                ...BASE_ACTIVE_FILTER,
                $or: [{ lastLoginAt: { $lte: cutoff } }, { lastLoginAt: { $exists: false }, createdAt: { $lte: cutoff } }],
            };
        }
        case "zero_links": {
            const usersWithLinks = await LinkModel.distinct("userId", { isArchived: { $ne: true } });
            return {
                ...BASE_ACTIVE_FILTER,
                _id: { $nin: usersWithLinks },
            };
        }
        case "free_plan":
            return { ...BASE_ACTIVE_FILTER, plan: "free" };
        case "pro_plan":
            return { ...BASE_ACTIVE_FILTER, plan: { $ne: "free" } };
        case "unverified_email":
            return { ...BASE_ACTIVE_FILTER, emailVerified: false };
        case "all_active":
        default:
            return { ...BASE_ACTIVE_FILTER };
    }
}

export async function getAllAudienceCounts(): Promise<Record<Exclude<AdminEmailAudience, "single">, number>> {
    const audiences: Array<Exclude<AdminEmailAudience, "single">> = [
        "all_active",
        "inactive_7d",
        "inactive_14d",
        "inactive_30d",
        "zero_links",
        "free_plan",
        "pro_plan",
        "unverified_email",
    ];

    const filters = await Promise.all(audiences.map((a) => getAudienceUserFilter(a)));
    const counts = await Promise.all(filters.map((f) => UserModel.countDocuments(f)));

    return audiences.reduce(
        (acc, key, idx) => {
            acc[key] = counts[idx] ?? 0;
            return acc;
        },
        {} as Record<Exclude<AdminEmailAudience, "single">, number>
    );
}
