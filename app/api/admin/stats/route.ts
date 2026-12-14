import { NextRequest } from "next/server";
import { ADMIN_ROLES } from "@/constants/enums";
import { requireAuth, requireRole } from "@/lib/auth/guards";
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
        const thirtyDaysAgo = new Date(now.getTime() - 30 * 86400_000);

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
            topCountriesRaw,
            plans,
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
        ]);

        const getUsdPrice = (key: string) => {
            const p = plans.find((item) => item.key === key);
            return p?.prices?.find((pr) => pr.currency === "USD")?.monthly ?? 0;
        };

        const lifetimeProUsers = Math.max(proUsers - trialUsers, 0);
        const freeUsers = Math.max(totalUsers - proUsers - businessUsers, 0);
        const estimatedMrrCents = lifetimeProUsers * getUsdPrice("pro");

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
