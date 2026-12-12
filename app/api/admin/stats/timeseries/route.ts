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

        return ok(
            {
                days,
                signups: signups.map((item) => ({ date: item._id, count: item.count })),
            },
            "Admin timeseries fetched successfully"
        );
    } catch (error) {
        return handleError(error);
    }
}
