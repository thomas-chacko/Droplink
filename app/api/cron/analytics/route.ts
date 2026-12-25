import { NextRequest } from "next/server";
import { Types } from "mongoose";
import { recordCronRun } from "@/lib/cron-status";
import { env } from "@/lib/env";
import { handleError, unauthorized } from "@/lib/errors";
import { ok } from "@/lib/response";
import connectDB from "@/server/db/connection";
import AnalyticsDailyModel from "@/server/models/AnalyticsDaily";
import ClickEventModel from "@/server/models/ClickEvent";
import ViewEventModel from "@/server/models/ViewEvent";

export async function GET(request: NextRequest) {
    try {
        const authHeader = request.headers.get("authorization");
        if (!env.CRON_SECRET || authHeader !== `Bearer ${env.CRON_SECRET}`) {
            throw unauthorized("Unauthorized cron request", "UNAUTHORIZED");
        }

        await connectDB();

        const dateParam = request.nextUrl.searchParams.get("date");
        const dayStart = dateParam
            ? new Date(`${dateParam}T00:00:00.000Z`)
            : new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate() - 1));
        const dayEnd = new Date(dayStart.getTime() + 86400_000);

        const [viewAgg, clickAgg] = await Promise.all([
            ViewEventModel.aggregate<{
                _id: Types.ObjectId;
                views: number;
                visitors: string[];
                countries: Array<string | null>;
                referrers: Array<string | null>;
            }>([
                { $match: { createdAt: { $gte: dayStart, $lt: dayEnd } } },
                {
                    $group: {
                        _id: "$userId",
                        views: { $sum: 1 },
                        visitors: { $addToSet: "$visitorHash" },
                        countries: { $push: "$country" },
                        referrers: { $push: "$referrer" },
                    },
                },
            ]),
            ClickEventModel.aggregate<{
                _id: Types.ObjectId;
                clicks: number;
                linkIds: Types.ObjectId[];
            }>([
                { $match: { createdAt: { $gte: dayStart, $lt: dayEnd } } },
                {
                    $group: {
                        _id: "$userId",
                        clicks: { $sum: 1 },
                        linkIds: { $push: "$linkId" },
                    },
                },
            ]),
        ]);

        const byUser = new Map<
            string,
            {
                views: number;
                uniqueVisitors: number;
                clicks: number;
                byLink: Array<{ linkId: Types.ObjectId; clicks: number }>;
                byCountry: Array<{ country: string; views: number }>;
                byReferrer: Array<{ source: string; views: number }>;
            }
        >();

        for (const v of viewAgg) {
            const countryCounts = new Map<string, number>();
            for (const c of v.countries) {
                if (!c) continue;
                countryCounts.set(c, (countryCounts.get(c) ?? 0) + 1);
            }
            const refCounts = new Map<string, number>();
            for (const r of v.referrers) {
                const key = r || "Direct";
                refCounts.set(key, (refCounts.get(key) ?? 0) + 1);
            }

            byUser.set(String(v._id), {
                views: v.views,
                uniqueVisitors: v.visitors.filter(Boolean).length,
                clicks: 0,
                byLink: [],
                byCountry: Array.from(countryCounts.entries()).map(([country, views]) => ({ country, views })),
                byReferrer: Array.from(refCounts.entries()).map(([source, views]) => ({ source, views })),
            });
        }

        for (const c of clickAgg) {
            const linkCounts = new Map<string, { linkId: Types.ObjectId; clicks: number }>();
            for (const lid of c.linkIds) {
                const key = String(lid);
                const prev = linkCounts.get(key);
                linkCounts.set(key, { linkId: lid, clicks: (prev?.clicks ?? 0) + 1 });
            }

            const existing = byUser.get(String(c._id)) ?? {
                views: 0,
                uniqueVisitors: 0,
                clicks: 0,
                byLink: [],
                byCountry: [],
                byReferrer: [],
            };
            existing.clicks = c.clicks;
            existing.byLink = Array.from(linkCounts.values());
            byUser.set(String(c._id), existing);
        }

        const ops = Array.from(byUser.entries()).map(([userId, data]) => ({
            updateOne: {
                filter: { userId: new Types.ObjectId(userId), date: dayStart },
                update: { $set: data },
                upsert: true,
            },
        }));

        if (ops.length > 0) {
            await AnalyticsDailyModel.bulkWrite(ops);
        }

        const dateStr = dayStart.toISOString().slice(0, 10);
        await recordCronRun("analytics", { date: dateStr, usersAggregated: ops.length });

        return ok({ date: dateStr, usersAggregated: ops.length }, "Analytics aggregated");
    } catch (error) {
        return handleError(error);
    }
}
