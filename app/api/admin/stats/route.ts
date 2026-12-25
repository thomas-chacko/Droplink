import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { ADMIN_ROLES, LINK_TYPES } from "@/constants/enums";
import { requireAuth, requireRole } from "@/lib/auth/guards";
import { getCronStatuses } from "@/lib/cron-status";
import { env } from "@/lib/env";
import { handleError } from "@/lib/errors";
import { ok } from "@/lib/response";
import connectDB from "@/server/db/connection";
import ClickEventModel from "@/server/models/ClickEvent";
import LinkModel from "@/server/models/Link";
import PlanModel from "@/server/models/Plan";
import ReportModel from "@/server/models/Report";
import SupportTicketModel from "@/server/models/SupportTicket";
import UserModel from "@/server/models/User";
import ViewEventModel from "@/server/models/ViewEvent";

export async function GET(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        requireRole(auth, ADMIN_ROLES);
        await connectDB();

        const now = new Date();
        const sevenDaysAgo = new Date(now.getTime() - 7 * 86400_000);
        const fourteenDaysAgo = new Date(now.getTime() - 14 * 86400_000);
        const thirtyDaysAgo = new Date(now.getTime() - 30 * 86400_000);
        const leaderboardRange = request.nextUrl.searchParams.get("range") === "7d" ? "7d" : "30d";
        const leaderboardSince = leaderboardRange === "7d" ? sevenDaysAgo : thirtyDaysAgo;

        const pingStart = Date.now();
        await mongoose.connection.db?.admin().ping();
        const dbLatencyMs = Date.now() - pingStart;

        const [
            totalUsers,
            verifiedUsers,
            newUsers7d,
            newUsers30d,
            proUsers,
            trialUsers,
            businessUsers,
            suspendedUsers,
            totalLinks,
            flaggedLinks,
            openReports,
            openTickets,
            totalViews,
            totalClicks,
            publicUsers,
            googleUsers,
            inactive14dCount,
            usersWithLinksRaw,
            linkTypesRaw,
            buttonStylesRaw,
            bgEffectsRaw,
            topViewCreatorsRaw,
            topClickCreatorsRaw,
            topCountriesRaw,
            plans,
            cronStatuses,
        ] = await Promise.all([
            UserModel.countDocuments({ deletedAt: { $exists: false } }),
            UserModel.countDocuments({ deletedAt: { $exists: false }, emailVerified: true }),
            UserModel.countDocuments({ deletedAt: { $exists: false }, createdAt: { $gte: sevenDaysAgo } }),
            UserModel.countDocuments({ deletedAt: { $exists: false }, createdAt: { $gte: thirtyDaysAgo } }),
            UserModel.countDocuments({ deletedAt: { $exists: false }, plan: "pro" }),
            UserModel.countDocuments({
                deletedAt: { $exists: false },
                plan: "pro",
                planExpiresAt: { $gt: now },
            }),
            UserModel.countDocuments({ deletedAt: { $exists: false }, plan: "business" }),
            UserModel.countDocuments({ deletedAt: { $exists: false }, status: { $in: ["suspended", "banned"] } }),
            LinkModel.countDocuments({ isArchived: { $ne: true } }),
            LinkModel.countDocuments({ isFlagged: true }),
            ReportModel.countDocuments({ status: { $in: ["open", "reviewing"] } }),
            SupportTicketModel.countDocuments({ status: { $in: ["open", "in_progress"] } }),
            ViewEventModel.countDocuments(),
            ClickEventModel.countDocuments(),
            UserModel.countDocuments({
                deletedAt: { $exists: false },
                emailVerified: true,
                "settings.isPublic": true,
            }),
            UserModel.countDocuments({
                deletedAt: { $exists: false },
                googleId: { $exists: true, $nin: [null, ""] },
            }),
            UserModel.countDocuments({
                deletedAt: { $exists: false },
                status: "active",
                $or: [
                    { lastLoginAt: { $lte: fourteenDaysAgo } },
                    { lastLoginAt: { $exists: false }, createdAt: { $lte: fourteenDaysAgo } },
                ],
            }),
            LinkModel.aggregate<{ count: number }>([
                { $match: { isArchived: { $ne: true } } },
                { $group: { _id: "$userId" } },
                { $count: "count" },
            ]),
            LinkModel.aggregate<{ _id: string; count: number }>([
                { $match: { isArchived: { $ne: true } } },
                { $group: { _id: "$type", count: { $sum: 1 } } },
            ]),
            UserModel.aggregate<{ _id: string; count: number }>([
                { $match: { deletedAt: { $exists: false } } },
                { $group: { _id: { $ifNull: ["$theme.buttonStyle", "rounded"] }, count: { $sum: 1 } } },
                { $sort: { count: -1 } },
            ]),
            UserModel.aggregate<{ _id: string; count: number }>([
                { $match: { deletedAt: { $exists: false } } },
                { $group: { _id: { $ifNull: ["$theme.backgroundEffect", "none"] }, count: { $sum: 1 } } },
                { $sort: { count: -1 } },
            ]),
            ViewEventModel.aggregate<{ _id: mongoose.Types.ObjectId; views: number }>([
                { $match: { createdAt: { $gte: leaderboardSince } } },
                { $group: { _id: "$userId", views: { $sum: 1 } } },
                { $sort: { views: -1 } },
                { $limit: 20 },
            ]),
            ClickEventModel.aggregate<{ _id: mongoose.Types.ObjectId; clicks: number }>([
                { $match: { createdAt: { $gte: leaderboardSince } } },
                { $group: { _id: "$userId", clicks: { $sum: 1 } } },
                { $sort: { clicks: -1 } },
                { $limit: 20 },
            ]),
            ViewEventModel.aggregate<{ _id: string; views: number }>([
                { $match: { createdAt: { $gte: thirtyDaysAgo }, country: { $exists: true, $nin: [null, ""] } } },
                { $group: { _id: "$country", views: { $sum: 1 } } },
                { $sort: { views: -1 } },
                { $limit: 5 },
            ]),
            PlanModel.find().select("key prices").lean() as unknown as Array<{
                key: string;
                prices: Array<{ currency: string; monthly: number }>;
            }>,
            getCronStatuses(),
        ]);

        const getUsdPrice = (key: string) => {
            const p = plans.find((item) => item.key === key);
            return p?.prices?.find((pr) => pr.currency === "USD")?.monthly ?? 0;
        };

        const lifetimeProUsers = Math.max(proUsers - trialUsers, 0);
        const freeUsers = Math.max(totalUsers - proUsers - businessUsers, 0);
        const estimatedMrrCents = lifetimeProUsers * getUsdPrice("pro");
        const usersWithLinks = usersWithLinksRaw[0]?.count ?? 0;

        const activationFunnel = [
            { stage: "Signed Up", users: totalUsers },
            { stage: "Email Verified", users: verifiedUsers },
            { stage: "Added ≥1 Link", users: usersWithLinks },
            { stage: "Public Profile", users: publicUsers },
            { stage: "Trial / Pro", users: proUsers + businessUsers },
        ];

        const LINK_TYPE_LABELS: Record<string, string> = {
            link: "Standard Link",
            youtube: "YouTube",
            spotify: "Spotify",
            whatsapp: "WhatsApp",
            upi: "UPI Pay Me",
            social: "Social",
            email: "Email",
            phone: "Phone",
            header: "Header",
        };
        const linkTypeCountMap = new Map(linkTypesRaw.map((row) => [row._id, row.count]));
        const linkTypeBreakdown = LINK_TYPES.map((typeKey) => ({
            type: typeKey,
            label: LINK_TYPE_LABELS[typeKey] ?? typeKey,
            count: linkTypeCountMap.get(typeKey) ?? 0,
        })).sort((a, b) => b.count - a.count);

        const emailPasswordUsers = Math.max(totalUsers - googleUsers, 0);
        const authSplit = [
            { method: "Google OAuth", count: googleUsers },
            { method: "Email / Password", count: emailPasswordUsers },
        ];

        const buttonStylePopularity = buttonStylesRaw.map((row) => ({
            style: row._id || "rounded",
            count: row.count,
        }));
        const backgroundEffectPopularity = bgEffectsRaw.map((row) => ({
            effect: row._id || "none",
            count: row.count,
        }));

        // Build Top 10 Creators Leaderboard
        const viewByCreator = new Map(topViewCreatorsRaw.map((r) => [String(r._id), r.views]));
        const clickByCreator = new Map(topClickCreatorsRaw.map((r) => [String(r._id), r.clicks]));
        const creatorIds = Array.from(
            new Set([...viewByCreator.keys(), ...clickByCreator.keys()])
        ).map((id) => new mongoose.Types.ObjectId(id));

        const creatorUsers = creatorIds.length
            ? await UserModel.find({ _id: { $in: creatorIds }, deletedAt: { $exists: false } })
                  .select("username name plan verifiedBadge")
                  .lean()
            : [];

        const topCreators = creatorUsers
            .map((u) => {
                const uid = String(u._id);
                const views = viewByCreator.get(uid) ?? 0;
                const clicks = clickByCreator.get(uid) ?? 0;
                const ctr = views > 0 ? Number(((clicks / views) * 100).toFixed(1)) : 0;
                return {
                    userId: uid,
                    username: u.username,
                    name: u.name,
                    plan: u.plan,
                    verifiedBadge: Boolean(u.verifiedBadge),
                    views,
                    clicks,
                    ctr,
                };
            })
            .sort((a, b) => b.views + b.clicks - (a.views + a.clicks))
            .slice(0, 10);

        return ok(
            {
                totalUsers,
                verifiedUsers,
                newUsers7d,
                newUsers30d,
                activePaidUsers: proUsers + businessUsers,
                trialUsers,
                lifetimeProUsers,
                planBreakdown: {
                    free: freeUsers,
                    pro: proUsers,
                    business: businessUsers,
                },
                activationFunnel,
                linkTypeBreakdown,
                authSplit,
                buttonStylePopularity,
                backgroundEffectPopularity,
                inactive14dCount,
                leaderboardRange,
                topCreators,
                systemHealth: {
                    dbConnected: mongoose.connection.readyState === 1,
                    dbLatencyMs,
                    smtpConfigured: Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS),
                    cronStatuses,
                },
                suspendedUsers,
                totalLinks,
                flaggedLinks,
                openReports,
                openTickets,
                totalViews,
                totalClicks,
                topCountries: topCountriesRaw.map((c) => ({ country: c._id, views: c.views })),
                estimatedMrrCents,
            },
            "Admin stats fetched successfully"
        );
    } catch (error) {
        return handleError(error);
    }
}
