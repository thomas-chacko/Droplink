import { NextRequest } from "next/server";
import { ADMIN_ROLES, PLAN_KEYS, USER_ROLES, USER_STATUSES } from "@/constants/enums";
import { requireAuth, requireRole } from "@/lib/auth/guards";
import { handleError } from "@/lib/errors";
import { ok } from "@/lib/response";
import { paginationSchema } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import LinkModel from "@/server/models/Link";
import UserModel from "@/server/models/User";

function escapeRegex(value: string) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        requireRole(auth, ADMIN_ROLES);
        await connectDB();

        const sp = request.nextUrl.searchParams;
        const { page, limit, q } = paginationSchema.parse({
            page: sp.get("page") ?? 1,
            limit: sp.get("limit") ?? 20,
            q: sp.get("q") ?? undefined,
        });

        const filter: Record<string, unknown> = { deletedAt: { $exists: false } };

        const plan = sp.get("plan");
        if (plan && (PLAN_KEYS as readonly string[]).includes(plan)) {
            filter.plan = plan;
        }

        const status = sp.get("status");
        if (status && (USER_STATUSES as readonly string[]).includes(status)) {
            filter.status = status;
        }

        const role = sp.get("role");
        if (role && (USER_ROLES as readonly string[]).includes(role)) {
            filter.role = role;
        }

        const badge = sp.get("badge");
        if (badge === "verified") {
            filter.verifiedBadge = true;
        } else if (badge === "unverified") {
            filter.verifiedBadge = { $ne: true };
        }

        if (q) {
            const regex = new RegExp(escapeRegex(q), "i");
            filter.$or = [{ username: regex }, { email: regex }, { name: regex }];
        }

        const skip = (page - 1) * limit;
        const baseFilter = { deletedAt: { $exists: false } };
        const [items, total, totalUsers, proUsers, verifiedBadges, suspendedUsers] = await Promise.all([
            UserModel.find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .select("-password")
                .lean(),
            UserModel.countDocuments(filter),
            UserModel.countDocuments(baseFilter),
            UserModel.countDocuments({ ...baseFilter, plan: { $ne: "free" } }),
            UserModel.countDocuments({ ...baseFilter, verifiedBadge: true }),
            UserModel.countDocuments({ ...baseFilter, status: { $in: ["suspended", "banned"] } }),
        ]);

        const userIds = items.map((u) => u._id);
        const linkStats = userIds.length
            ? await LinkModel.aggregate<{ _id: unknown; linkCount: number; totalClicks: number }>([
                  { $match: { userId: { $in: userIds }, isArchived: { $ne: true } } },
                  {
                      $group: {
                          _id: "$userId",
                          linkCount: { $sum: 1 },
                          totalClicks: { $sum: { $ifNull: ["$clickCount", 0] } },
                      },
                  },
              ])
            : [];
        const linkStatsMap = new Map(linkStats.map((row) => [String(row._id), row]));

        const enrichedItems = items.map((u) => {
            const stats = linkStatsMap.get(String(u._id));
            return {
                ...u,
                authProvider: u.googleId ? "google" : "email",
                linkCount: stats?.linkCount ?? 0,
                totalClicks: stats?.totalClicks ?? 0,
            };
        });

        return ok(enrichedItems, "Users fetched successfully", {
            meta: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
                summary: {
                    totalUsers,
                    proUsers,
                    verifiedBadges,
                    suspendedUsers,
                },
            },
        });
    } catch (error) {
        return handleError(error);
    }
}
