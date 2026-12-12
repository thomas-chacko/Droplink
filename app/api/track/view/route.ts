import { z } from "zod";
import {
    extractCountry,
    extractReferrerHost,
    getVisitorHash,
    isBotUserAgent,
    parseUserAgent,
} from "@/lib/analytics";
import { isBlocked } from "@/lib/auth/guards";
import { handleError, notFound } from "@/lib/errors";
import { enforceRateLimit, getClientIp } from "@/lib/rate-limit";
import { ok } from "@/lib/response";
import { parseBody } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import UserModel from "@/server/models/User";
import ViewEventModel from "@/server/models/ViewEvent";

const trackViewSchema = z.object({
    username: z.string().trim().toLowerCase().min(1).max(30),
    referrer: z.string().trim().max(2048).optional(),
});

export async function POST(request: Request) {
    try {
        const ip = getClientIp(request);
        await enforceRateLimit(
            { key: `track-view:${ip}`, limit: 60, windowSeconds: 60 },
            "Too many tracking requests"
        );

        const ua = request.headers.get("user-agent") ?? "";
        if (isBotUserAgent(ua)) {
            return ok({ tracked: false, reason: "bot" }, "Ignored");
        }

        const { username, referrer } = await parseBody(request, trackViewSchema);
        await connectDB();

        const user = await UserModel.findOne({ username }).select(
            "_id status emailVerified deletedAt settings.isPublic"
        );
        if (!user || user.deletedAt || isBlocked(user.status) || !user.emailVerified || !user.settings?.isPublic) {
            throw notFound("User not found", "NOT_FOUND");
        }

        const { device, browser, os } = parseUserAgent(ua);
        const rawReferrer = referrer || request.headers.get("referer");

        await ViewEventModel.create({
            userId: user._id,
            visitorHash: getVisitorHash(ip, ua),
            referrer: extractReferrerHost(rawReferrer),
            country: extractCountry(request),
            device,
            browser,
            os,
        });

        return ok({ tracked: true }, "View tracked");
    } catch (error) {
        return handleError(error);
    }
}
