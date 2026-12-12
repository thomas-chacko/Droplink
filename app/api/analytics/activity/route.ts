import { NextRequest } from "next/server";
import { Types } from "mongoose";
import { requireAuth } from "@/lib/auth/guards";
import { getLimits } from "@/lib/entitlements";
import { handleError, notFound } from "@/lib/errors";
import { ok } from "@/lib/response";
import { paginationSchema } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import ClickEventModel from "@/server/models/ClickEvent";
import LinkModel from "@/server/models/Link";
import UserModel from "@/server/models/User";
import ViewEventModel from "@/server/models/ViewEvent";

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });

function formatCountryName(code?: string): string | undefined {
    if (!code) return undefined;
    const upper = code.trim().toUpperCase();
    if (upper.length !== 2) return upper;
    try {
        return regionNames.of(upper) || upper;
    } catch {
        return upper;
    }
}

function capitalize(str?: string): string | undefined {
    if (!str) return undefined;
    return str.charAt(0).toUpperCase() + str.slice(1);
}

type ViewRow = {
    _id: unknown;
    country?: string;
    referrer?: string;
    device?: string;
    browser?: string;
    os?: string;
    createdAt: Date;
};

type ClickRow = {
    _id: unknown;
    linkId: Types.ObjectId;
    country?: string;
    referrer?: string;
    device?: string;
    createdAt: Date;
};

export async function GET(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        await connectDB();

        const sp = request.nextUrl.searchParams;
        const { page, limit } = paginationSchema.parse({
            page: sp.get("page") ?? 1,
            limit: sp.get("limit") ?? 5,
        });
        const typeParam = sp.get("type");
        const filterType = typeParam === "view" || typeParam === "click" ? typeParam : "all";

        const user = await UserModel.findById(auth.userId).select(
            "plan planExpiresAt trialEndsAt limitOverrides deletedAt"
        );
        if (!user || user.deletedAt) {
            throw notFound("User not found", "NOT_FOUND");
        }

        const limits = await getLimits(user);
        const since = new Date(Date.now() - limits.analyticsRetentionDays * 86400_000);
        const userObjectId = new Types.ObjectId(auth.userId);
        const skip = (page - 1) * limit;

        const viewFilter = { userId: userObjectId, createdAt: { $gte: since } };
        const clickFilter = { userId: userObjectId, createdAt: { $gte: since } };

        const [recentViews, recentClicks, viewTotal, clickTotal, links] = await Promise.all([
            filterType === "click"
                ? Promise.resolve([] as ViewRow[])
                : (ViewEventModel.find(viewFilter)
                      .sort({ createdAt: -1 })
                      .skip(filterType === "view" ? skip : 0)
                      .limit(filterType === "view" ? limit : skip + limit)
                      .select("country referrer device browser os createdAt")
                      .lean() as unknown as Promise<ViewRow[]>),
            filterType === "view"
                ? Promise.resolve([] as ClickRow[])
                : (ClickEventModel.find(clickFilter)
                      .sort({ createdAt: -1 })
                      .skip(filterType === "click" ? skip : 0)
                      .limit(filterType === "click" ? limit : skip + limit)
                      .select("linkId country referrer device createdAt")
                      .lean() as unknown as Promise<ClickRow[]>),
            filterType === "click" ? Promise.resolve(0) : ViewEventModel.countDocuments(viewFilter),
            filterType === "view" ? Promise.resolve(0) : ClickEventModel.countDocuments(clickFilter),
            filterType === "view"
                ? Promise.resolve([] as Array<{ _id: Types.ObjectId; title: string }>)
                : (LinkModel.find({ userId: userObjectId })
                      .select("_id title")
                      .lean() as unknown as Promise<Array<{ _id: Types.ObjectId; title: string }>>),
        ]);

        const linkTitleMap = new Map(links.map((l) => [String(l._id), l.title]));

        const mappedViews = recentViews.map((v) => {
            const countryName = formatCountryName(v.country);
            const deviceLabel = capitalize(v.device);
            const browserOs = [v.browser, v.os].filter(Boolean).join(" on ");
            const source = v.referrer && v.referrer !== "Direct" ? v.referrer : "Direct";

            return {
                id: `v-${String(v._id)}`,
                type: "view" as const,
                title: countryName ? `Profile visit from ${countryName}` : "Profile visit",
                meta: [browserOs || deviceLabel, source !== "Direct" ? `via ${source}` : "Direct visit"]
                    .filter(Boolean)
                    .join(" · "),
                countryName,
                device: deviceLabel,
                browser: v.browser,
                os: v.os,
                referrer: source,
                createdAt: v.createdAt,
            };
        });

        const mappedClicks = recentClicks.map((c) => {
            const countryName = formatCountryName(c.country);
            const deviceLabel = capitalize(c.device);
            const linkTitle = linkTitleMap.get(String(c.linkId)) || "Link";
            const source = c.referrer && c.referrer !== "Direct" ? c.referrer : "Direct";

            return {
                id: `c-${String(c._id)}`,
                type: "click" as const,
                title: `Clicked "${linkTitle}"`,
                meta: [countryName, deviceLabel ? `${deviceLabel} device` : undefined, source !== "Direct" ? `via ${source}` : undefined]
                    .filter(Boolean)
                    .join(" · "),
                countryName,
                device: deviceLabel,
                referrer: source,
                linkTitle,
                createdAt: c.createdAt,
            };
        });

        const merged = [...mappedViews, ...mappedClicks].sort(
            (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );

        const items = filterType === "all" ? merged.slice(skip, skip + limit) : merged;
        const total =
            filterType === "view" ? viewTotal : filterType === "click" ? clickTotal : viewTotal + clickTotal;
        const totalPages = Math.max(1, Math.ceil(total / limit));
        const hasMore = skip + items.length < total;

        return ok(items, "Recent activity fetched", {
            meta: { page, limit, total, totalPages, hasMore },
        });
    } catch (error) {
        return handleError(error);
    }
}
