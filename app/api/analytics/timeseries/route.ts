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

        const [viewSeries, clickSeries] = await Promise.all([
            ViewEventModel.aggregate<{ _id: string; count: number }>([
                { $match: { userId: userObjectId, createdAt: { $gte: range.since } } },
                { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, count: { $sum: 1 } } },
            ]),
            ClickEventModel.aggregate<{ _id: string; count: number }>([
                { $match: { userId: userObjectId, createdAt: { $gte: range.since } } },
                { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, count: { $sum: 1 } } },
            ]),
        ]);

        const viewMap = new Map(viewSeries.map((v) => [v._id, v.count]));
        const clickMap = new Map(clickSeries.map((c) => [c._id, c.count]));

        const points: Array<{ date: string; views: number; clicks: number }> = [];
        for (let i = range.effectiveDays - 1; i >= 0; i--) {
            const d = new Date(Date.now() - i * 86400_000).toISOString().slice(0, 10);
            points.push({
                date: d,
                views: viewMap.get(d) ?? 0,
                clicks: clickMap.get(d) ?? 0,
            });
        }

        return ok(
            {
                effectiveDays: range.effectiveDays,
                clamped: range.clamped,
                series: points,
            },
            "Analytics timeseries fetched"
        );
    } catch (error) {
        return handleError(error);
    }
}
