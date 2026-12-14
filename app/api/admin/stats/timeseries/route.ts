import { NextRequest } from "next/server";
import { ADMIN_ROLES } from "@/constants/enums";
import { requireAuth, requireRole } from "@/lib/auth/guards";
import { handleError } from "@/lib/errors";
import { ok } from "@/lib/response";
import connectDB from "@/server/db/connection";
import ClickEventModel from "@/server/models/ClickEvent";
import UserModel from "@/server/models/User";
import ViewEventModel from "@/server/models/ViewEvent";

export async function GET(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        requireRole(auth, ADMIN_ROLES);
        await connectDB();

        const daysParam = Number(request.nextUrl.searchParams.get("days") ?? "30");
        const days = Number.isFinite(daysParam) ? Math.min(Math.max(daysParam, 7), 90) : 30;
        const start = new Date(Date.now() - days * 86400_000);

        const [signups, viewsAgg, clicksAgg] = await Promise.all([
            UserModel.aggregate<{ _id: string; count: number }>([
                {
                    $match: {
                        deletedAt: { $exists: false },
                        createdAt: { $gte: start },
                    },
                },
                {
                    $group: {
                        _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                        count: { $sum: 1 },
                    },
                },
                { $sort: { _id: 1 } },
            ]),
            ViewEventModel.aggregate<{ _id: string; count: number }>([
                { $match: { createdAt: { $gte: start } } },
                {
                    $group: {
                        _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                        count: { $sum: 1 },
                    },
                },
            ]),
            ClickEventModel.aggregate<{ _id: string; count: number }>([
                { $match: { createdAt: { $gte: start } } },
                {
                    $group: {
                        _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                        count: { $sum: 1 },
                    },
                },
            ]),
        ]);

        const signupsByDate = new Map(signups.map((item) => [item._id, item.count]));
        const viewsByDate = new Map(viewsAgg.map((item) => [item._id, item.count]));
        const clicksByDate = new Map(clicksAgg.map((item) => [item._id, item.count]));

        const series: Array<{ date: string; count: number }> = [];
        const traffic: Array<{ date: string; views: number; clicks: number }> = [];

        for (let i = days - 1; i >= 0; i--) {
            const d = new Date(Date.now() - i * 86400_000);
            const key = d.toISOString().slice(0, 10);
            series.push({ date: key, count: signupsByDate.get(key) ?? 0 });
            traffic.push({
                date: key,
                views: viewsByDate.get(key) ?? 0,
                clicks: clicksByDate.get(key) ?? 0,
            });
        }

        return ok(
            {
                days,
                signups: series,
                traffic,
            },
            "Admin timeseries fetched successfully"
        );
    } catch (error) {
        return handleError(error);
    }
}
