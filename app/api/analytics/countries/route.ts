import { NextRequest } from "next/server";
import { Types } from "mongoose";
import { resolveAnalyticsRange } from "@/lib/analytics";
import { requireAuth } from "@/lib/auth/guards";
import { handleError, unauthorized } from "@/lib/errors";
import { formatCountryName } from "@/lib/geo";
import { ok } from "@/lib/response";
import connectDB from "@/server/db/connection";
import UserModel from "@/server/models/User";
import ViewEventModel from "@/server/models/ViewEvent";

export async function GET(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        await connectDB();

        const user = await UserModel.findById(auth.userId).select("plan planExpiresAt trialEndsAt limitOverrides");
        if (!user) throw unauthorized("Unauthorized", "UNAUTHORIZED");

        const range = await resolveAnalyticsRange(user, request.nextUrl.searchParams.get("range"));
        const userObjectId = new Types.ObjectId(auth.userId);

        const countries = await ViewEventModel.aggregate<{ _id: string | null; views: number }>([
            { $match: { userId: userObjectId, createdAt: { $gte: range.since } } },
            { $group: { _id: "$country", views: { $sum: 1 } } },
            { $sort: { views: -1 } },
            { $limit: 25 },
        ]);

        return ok(
            countries.map((c) => ({
                code: c._id || null,
                country: formatCountryName(c._id) || "Unknown",
                views: c.views,
            })),
            "Countries fetched"
        );
    } catch (error) {
        return handleError(error);
    }
}
