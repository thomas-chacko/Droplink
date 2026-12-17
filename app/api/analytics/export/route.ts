import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { resolveAnalyticsRange } from "@/lib/analytics";
import { requireAuth, requirePlan } from "@/lib/auth/guards";
import { handleError, unauthorized } from "@/lib/errors";
import { getFeatureGates } from "@/lib/feature-gates";
import connectDB from "@/server/db/connection";
import ClickEventModel from "@/server/models/ClickEvent";
import UserModel from "@/server/models/User";
import ViewEventModel from "@/server/models/ViewEvent";

export async function GET(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        const featureGates = await getFeatureGates();
        if (featureGates.features.csvExport === "pro") {
            await requirePlan(auth, "pro");
        }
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

        const rows = ["date,views,clicks"];
        for (let i = range.effectiveDays - 1; i >= 0; i--) {
            const d = new Date(Date.now() - i * 86400_000).toISOString().slice(0, 10);
            rows.push(`${d},${viewMap.get(d) ?? 0},${clickMap.get(d) ?? 0}`);
        }

        return new NextResponse(rows.join("\n"), {
            status: 200,
            headers: {
                "Content-Type": "text/csv; charset=utf-8",
                "Content-Disposition": `attachment; filename="droplink-analytics-${range.effectiveDays}d.csv"`,
            },
        });
    } catch (error) {
        return handleError(error);
    }
}
