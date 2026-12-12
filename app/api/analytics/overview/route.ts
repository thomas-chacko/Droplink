import { NextRequest } from "next/server";
import { Types } from "mongoose";
import { resolveAnalyticsRange } from "@/lib/analytics";
import { requireAuth } from "@/lib/auth/guards";
import { handleError, unauthorized } from "@/lib/errors";
import { ok } from "@/lib/response";
import connectDB from "@/server/db/connection";
import ClickEventModel from "@/server/models/ClickEvent";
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

        const match = { userId: userObjectId, createdAt: { $gte: range.since } };
        const [views, uniqueAgg, clicks] = await Promise.all([
            ViewEventModel.countDocuments(match),
            ViewEventModel.aggregate([
                { $match: { ...match, visitorHash: { $exists: true, $nin: [null, ""] } } },
                { $group: { _id: "$visitorHash" } },
                { $count: "count" },
            ]),
            ClickEventModel.countDocuments(match),
        ]);

        const uniqueVisitors = (uniqueAgg[0]?.count as number | undefined) ?? 0;
        const ctr = views > 0 ? Number(((clicks / views) * 100).toFixed(1)) : 0;

        return ok(
            {
                views,
                uniqueVisitors,
                clicks,
                ctr,
                effectiveDays: range.effectiveDays,
                maxRetentionDays: range.maxRetentionDays,
                clamped: range.clamped,
            },
            "Analytics overview fetched"
        );
    } catch (error) {
        return handleError(error);
    }
}
