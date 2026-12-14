import { NextRequest } from "next/server";
import { ADMIN_ROLES } from "@/constants/enums";
import { requireAuth, requireRole } from "@/lib/auth/guards";
import { handleError } from "@/lib/errors";
import { ok } from "@/lib/response";
import connectDB from "@/server/db/connection";
import UserModel from "@/server/models/User";

export async function GET(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        requireRole(auth, ADMIN_ROLES);
        await connectDB();

        const daysParam = Number(request.nextUrl.searchParams.get("days") ?? "30");
        const days = Number.isFinite(daysParam) ? Math.min(Math.max(daysParam, 7), 90) : 30;
        const start = new Date(Date.now() - days * 86400_000);

        const signups = await UserModel.aggregate<{ _id: string; count: number }>([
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
        ]);

        const byDate = new Map(signups.map((item) => [item._id, item.count]));
        const series: Array<{ date: string; count: number }> = [];
        for (let i = days - 1; i >= 0; i--) {
            const d = new Date(Date.now() - i * 86400_000);
            const key = d.toISOString().slice(0, 10);
            series.push({ date: key, count: byDate.get(key) ?? 0 });
        }

        return ok(
            {
                days,
                signups: series,
            },
            "Admin timeseries fetched successfully"
        );
    } catch (error) {
        return handleError(error);
    }
}
