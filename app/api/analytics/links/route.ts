import { NextRequest } from "next/server";
import { Types } from "mongoose";
import { resolveAnalyticsRange } from "@/lib/analytics";
import { requireAuth } from "@/lib/auth/guards";
import { handleError, unauthorized } from "@/lib/errors";
import { ok } from "@/lib/response";
import connectDB from "@/server/db/connection";
import ClickEventModel from "@/server/models/ClickEvent";
import LinkModel from "@/server/models/Link";
import UserModel from "@/server/models/User";

export async function GET(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        await connectDB();

        const user = await UserModel.findById(auth.userId).select("plan planExpiresAt trialEndsAt limitOverrides");
        if (!user) throw unauthorized("Unauthorized", "UNAUTHORIZED");

        const range = await resolveAnalyticsRange(user, request.nextUrl.searchParams.get("range"));
        const userObjectId = new Types.ObjectId(auth.userId);

        const [agg, links] = await Promise.all([
            ClickEventModel.aggregate<{ _id: Types.ObjectId; clicks: number; lastClickedAt: Date }>([
                { $match: { userId: userObjectId, createdAt: { $gte: range.since } } },
                {
                    $group: {
                        _id: "$linkId",
                        clicks: { $sum: 1 },
                        lastClickedAt: { $max: "$createdAt" },
                    },
                },
                { $sort: { clicks: -1 } },
                { $limit: 50 },
            ]),
            LinkModel.find({ userId: userObjectId, isArchived: { $ne: true } })
                .select("_id title url type clickCount")
                .lean() as unknown as Array<{
                    _id: Types.ObjectId;
                    title: string;
                    url?: string;
                    type: string;
                    clickCount: number;
                }>,
        ]);

        const linkMap = new Map(links.map((l) => [String(l._id), l]));
        const items = agg.map((row) => {
            const link = linkMap.get(String(row._id));
            return {
                linkId: String(row._id),
                title: link?.title ?? "Deleted link",
                url: link?.url,
                clicks: row.clicks,
                totalClicks: link?.clickCount ?? row.clicks,
                lastClickedAt: row.lastClickedAt,
            };
        });

        return ok(items, "Top links fetched");
    } catch (error) {
        return handleError(error);
    }
}
