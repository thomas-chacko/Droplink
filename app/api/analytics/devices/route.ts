import { NextRequest } from "next/server";
import { Types } from "mongoose";
import { resolveAnalyticsRange } from "@/lib/analytics";
import { requireAuth } from "@/lib/auth/guards";
import { handleError, unauthorized } from "@/lib/errors";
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

        const [devices, browsers, osList] = await Promise.all([
            ViewEventModel.aggregate<{ _id: string | null; views: number }>([
                { $match: { userId: userObjectId, createdAt: { $gte: range.since } } },
                { $group: { _id: "$device", views: { $sum: 1 } } },
                { $sort: { views: -1 } },
            ]),
            ViewEventModel.aggregate<{ _id: string | null; views: number }>([
                { $match: { userId: userObjectId, createdAt: { $gte: range.since } } },
                { $group: { _id: "$browser", views: { $sum: 1 } } },
                { $sort: { views: -1 } },
            ]),
            ViewEventModel.aggregate<{ _id: string | null; views: number }>([
                { $match: { userId: userObjectId, createdAt: { $gte: range.since } } },
                { $group: { _id: "$os", views: { $sum: 1 } } },
                { $sort: { views: -1 } },
            ]),
        ]);

        return ok(
            {
                devices: devices.map((d) => ({ name: d._id || "unknown", views: d.views })),
                browsers: browsers.map((b) => ({ name: b._id || "Other", views: b.views })),
                os: osList.map((o) => ({ name: o._id || "Other", views: o.views })),
            },
            "Devices fetched"
        );
    } catch (error) {
        return handleError(error);
    }
}
