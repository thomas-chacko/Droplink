import { NextRequest } from "next/server";
import { ANNOUNCEMENT_AUDIENCES } from "@/constants/enums";
import { handleError } from "@/lib/errors";
import { ok } from "@/lib/response";
import connectDB from "@/server/db/connection";
import AnnouncementModel from "@/server/models/Announcement";

export async function GET(request: NextRequest) {
    try {
        await connectDB();
        const now = new Date();
        const audienceParam = request.nextUrl.searchParams.get("audience");
        const audiences =
            audienceParam && (ANNOUNCEMENT_AUDIENCES as readonly string[]).includes(audienceParam)
                ? ["all", audienceParam]
                : ["all"];

        const announcements = await AnnouncementModel.find({
            isActive: true,
            audience: { $in: audiences },
            $and: [
                { $or: [{ startsAt: { $exists: false } }, { startsAt: null }, { startsAt: { $lte: now } }] },
                { $or: [{ endsAt: { $exists: false } }, { endsAt: null }, { endsAt: { $gte: now } }] },
            ],
        })
            .sort({ createdAt: -1 })
            .select("title body type audience")
            .limit(5);

        return ok(announcements, "Announcements fetched successfully");
    } catch (error) {
        return handleError(error);
    }
}
