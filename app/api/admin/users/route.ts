import { NextRequest } from "next/server";
import { ADMIN_ROLES, PLAN_KEYS, USER_ROLES, USER_STATUSES } from "@/constants/enums";
import { requireAuth, requireRole } from "@/lib/auth/guards";
import { handleError } from "@/lib/errors";
import { ok } from "@/lib/response";
import { paginationSchema } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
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

        if (q) {
            const regex = new RegExp(escapeRegex(q), "i");
            filter.$or = [{ username: regex }, { email: regex }, { name: regex }];
        }

        const skip = (page - 1) * limit;
        const [items, total] = await Promise.all([
            UserModel.find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .select("-password"),
            UserModel.countDocuments(filter),
        ]);

        return ok(items, "Users fetched successfully", {
            meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
        });
    } catch (error) {
        return handleError(error);
    }
}
