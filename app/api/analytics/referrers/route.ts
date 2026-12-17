import { NextRequest } from "next/server";
import { Types } from "mongoose";
import { normalizeReferrerSource, resolveAnalyticsRange } from "@/lib/analytics";
import { requireAuth } from "@/lib/auth/guards";
import { handleError, unauthorized } from "@/lib/errors";
import { ok } from "@/lib/response";
import connectDB from "@/server/db/connection";
import UserModel from "@/server/models/User";
import ViewEventModel from "@/server/models/ViewEvent";

export async function GET(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        await connectDB();

        const user = await UserModel.findById(auth.userId).select("plan planExpiresAt trialEndsAt limitOverrides");
        if (!user) throw unauthorized("Unauthorized", "UNAUTHORIZED");

        const range = await resolveAnalyticsRange(user, request.nextUrl.searchParams.get("range"));
        const userObjectId = new Types.ObjectId(auth.userId);

        const referrers = await ViewEventModel.aggregate<{ _id: string | null; views: number }>([
            { $match: { userId: userObjectId, createdAt: { $gte: range.since } } },
            { $group: { _id: "$referrer", views: { $sum: 1 } } },
        ]);

        const merged = new Map<string, number>();
        for (const r of referrers) {
            const source = normalizeReferrerSource(r._id);
            merged.set(source, (merged.get(source) ?? 0) + r.views);
        }

        const sorted = Array.from(merged.entries())
            .map(([source, views]) => ({ source, views }))
            .sort((a, b) => b.views - a.views)
            .slice(0, 20);

        return ok(sorted, "Referrers fetched");
    } catch (error) {
        return handleError(error);
    }
}
