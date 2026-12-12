import { NextRequest } from "next/server";
import { ADMIN_ROLES } from "@/constants/enums";
import { requireAuth, requireRole } from "@/lib/auth/guards";
import { handleError } from "@/lib/errors";
import { ok } from "@/lib/response";
import connectDB from "@/server/db/connection";
import LinkModel from "@/server/models/Link";
import PlanModel from "@/server/models/Plan";
import ReportModel from "@/server/models/Report";
import UserModel from "@/server/models/User";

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
            newUsers7d,
            newUsers30d,
            proUsers,
            businessUsers,
            suspendedUsers,
            totalLinks,
            flaggedLinks,
            openReports,
            plans,
        ] = await Promise.all([
            UserModel.countDocuments({ deletedAt: { $exists: false } }),
            UserModel.countDocuments({ deletedAt: { $exists: false }, createdAt: { $gte: sevenDaysAgo } }),
            UserModel.countDocuments({ deletedAt: { $exists: false }, createdAt: { $gte: thirtyDaysAgo } }),
            UserModel.countDocuments({ deletedAt: { $exists: false }, plan: "pro" }),
            UserModel.countDocuments({ deletedAt: { $exists: false }, plan: "business" }),
            UserModel.countDocuments({ deletedAt: { $exists: false }, status: { $in: ["suspended", "banned"] } }),
            LinkModel.countDocuments({ isArchived: { $ne: true } }),
            LinkModel.countDocuments({ isFlagged: true }),
            ReportModel.countDocuments({ status: { $in: ["open", "reviewing"] } }),
            PlanModel.find().select("key prices").lean() as unknown as Array<{
                key: string;
                prices: Array<{ currency: string; monthly: number }>;
            }>,
        ]);

        const getUsdMonthly = (key: string) => {
            const p = plans.find((item) => item.key === key);
            return p?.prices?.find((pr) => pr.currency === "USD")?.monthly ?? 0;
        };

        const estimatedMrrCents =
            proUsers * getUsdMonthly("pro") + businessUsers * getUsdMonthly("business");

        return ok(
            {
                totalUsers,
                newUsers7d,
                newUsers30d,
                activePaidUsers: proUsers + businessUsers,
                planBreakdown: {
                    free: Math.max(totalUsers - proUsers - businessUsers, 0),
                    pro: proUsers,
                    business: businessUsers,
                },
                suspendedUsers,
                totalLinks,
                flaggedLinks,
                openReports,
                estimatedMrrCents,
            },
            "Admin stats fetched successfully"
        );
    } catch (error) {
        return handleError(error);
    }
}
