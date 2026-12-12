import { NextRequest } from "next/server";
import { ADMIN_ROLES } from "@/constants/enums";
import { requireAuth, requireRole } from "@/lib/auth/guards";
import { handleError } from "@/lib/errors";
import { ok } from "@/lib/response";
import { paginationSchema } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import LinkModel from "@/server/models/Link";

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

        const filter: Record<string, unknown> = {};
        if (sp.get("flagged") === "true") {
            filter.isFlagged = true;
        }
        if (sp.get("active") === "false") {
            filter.isActive = false;
        }
        if (q) {
            const regex = new RegExp(escapeRegex(q), "i");
            filter.$or = [{ title: regex }, { url: regex }];
        }

        const skip = (page - 1) * limit;
        const [items, total] = await Promise.all([
            LinkModel.find(filter)
                .sort({ isFlagged: -1, createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .populate("userId", "username email"),
            LinkModel.countDocuments(filter),
        ]);

        return ok(items, "Links fetched successfully", {
            meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
        });
    } catch (error) {
        return handleError(error);
    }
}
