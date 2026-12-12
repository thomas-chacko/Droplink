import { NextRequest } from "next/server";
import { Types } from "mongoose";
import { requireAuth } from "@/lib/auth/guards";
import { handleError } from "@/lib/errors";
import { ok } from "@/lib/response";
import connectDB from "@/server/db/connection";
import ClickEventModel from "@/server/models/ClickEvent";
import LinkModel from "@/server/models/Link";
import ViewEventModel from "@/server/models/ViewEvent";

export async function GET(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        await connectDB();

        const userObjectId = new Types.ObjectId(auth.userId);
        const fiveDaysAgo = new Date(Date.now() - 5 * 86400_000);

        const [recentViews, recentClicks, links] = await Promise.all([
            ViewEventModel.find({ userId: userObjectId, createdAt: { $gte: fiveDaysAgo } })
                .sort({ createdAt: -1 })
                .limit(6)
                .select("country referrer device createdAt")
                .lean() as unknown as Array<{
                    _id: unknown;
                    country?: string;
                    referrer?: string;
                    device?: string;
                    createdAt: Date;
                }>,
            ClickEventModel.find({ userId: userObjectId, createdAt: { $gte: fiveDaysAgo } })
                .sort({ createdAt: -1 })
                .limit(6)
                .select("linkId country device createdAt")
                .lean() as unknown as Array<{
                    _id: unknown;
                    linkId: Types.ObjectId;
                    country?: string;
                    device?: string;
                    createdAt: Date;
                }>,
            LinkModel.find({ userId: userObjectId })
                .select("_id title")
                .lean() as unknown as Array<{ _id: Types.ObjectId; title: string }>,
        ]);

        const linkTitleMap = new Map(links.map((l) => [String(l._id), l.title]));

        const items = [
            ...recentViews.map((v) => ({
                id: `v-${String(v._id)}`,
                type: "view" as const,
                title: `Profile view${v.country ? ` from ${v.country}` : ""}${v.referrer && v.referrer !== "Direct" ? ` via ${v.referrer}` : ""}`,
                meta: v.device ? `${v.device} device` : undefined,
                createdAt: v.createdAt,
            })),
            ...recentClicks.map((c) => ({
                id: `c-${String(c._id)}`,
                type: "click" as const,
                title: `Click on "${linkTitleMap.get(String(c.linkId)) || "Link"}"`,
                meta: c.country ? `from ${c.country}` : c.device ? `${c.device} device` : undefined,
                createdAt: c.createdAt,
            })),
        ]
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .slice(0, 5);

        return ok(items, "Recent activity fetched");
    } catch (error) {
        return handleError(error);
    }
}
