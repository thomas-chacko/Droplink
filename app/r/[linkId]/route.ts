import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import {
    extractCountry,
    extractReferrerHost,
    getVisitorHash,
    isBotUserAgent,
    parseUserAgent,
} from "@/lib/analytics";
import { isBlocked } from "@/lib/auth/guards";
import { getClientIp } from "@/lib/rate-limit";
import { buildUpiDeepLink, buildWhatsAppUrl } from "@/lib/rich-cards";
import { isSafeHttpUrl } from "@/lib/validators/link";
import connectDB from "@/server/db/connection";
import ClickEventModel from "@/server/models/ClickEvent";
import LinkModel from "@/server/models/Link";
import UserModel from "@/server/models/User";

function formatDestination(type: string, rawUrl?: string, title?: string, description?: string): string | null {
    if (!rawUrl) return null;
    if (type === "email") {
        return rawUrl.startsWith("mailto:") ? rawUrl : `mailto:${rawUrl}`;
    }
    if (type === "phone") {
        return rawUrl.startsWith("tel:") ? rawUrl : `tel:${rawUrl}`;
    }
    if (type === "whatsapp") {
        return buildWhatsAppUrl(rawUrl, description);
    }
    if (type === "upi") {
        return buildUpiDeepLink(rawUrl, title, description);
    }
    return isSafeHttpUrl(rawUrl) ? rawUrl : null;
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ linkId: string }> }) {
    const { linkId } = await params;
    if (!isValidObjectId(linkId)) {
        return NextResponse.json({ success: false, message: "Link not found" }, { status: 404 });
    }

    await connectDB();
    const now = new Date();

    const link = await LinkModel.findOne({
        _id: linkId,
        isActive: true,
        isArchived: { $ne: true },
        isFlagged: { $ne: true },
    }).select("userId type url title description scheduledStart scheduledEnd");

    if (!link) {
        return NextResponse.json({ success: false, message: "Link not found" }, { status: 404 });
    }

    if (
        (link.scheduledStart && link.scheduledStart > now) ||
        (link.scheduledEnd && link.scheduledEnd < now)
    ) {
        return NextResponse.json({ success: false, message: "Link is not active" }, { status: 404 });
    }

    const owner = await UserModel.findById(link.userId).select("status deletedAt emailVerified settings.isPublic");
    if (!owner || owner.deletedAt || isBlocked(owner.status) || !owner.emailVerified || !owner.settings?.isPublic) {
        return NextResponse.json({ success: false, message: "Link not found" }, { status: 404 });
    }

    const destination = formatDestination(link.type, link.url, link.title, link.description);
    if (!destination) {
        return NextResponse.json({ success: false, message: "Invalid link destination" }, { status: 404 });
    }

    const ua = request.headers.get("user-agent") ?? "";
    if (!isBotUserAgent(ua)) {
        const ip = getClientIp(request);
        const { device } = parseUserAgent(ua);
        await Promise.all([
            LinkModel.updateOne({ _id: link._id }, { $inc: { clickCount: 1 } }),
            ClickEventModel.create({
                linkId: link._id,
                userId: link.userId,
                visitorHash: getVisitorHash(ip, ua),
                referrer: extractReferrerHost(request.headers.get("referer")),
                country: extractCountry(request),
                device,
            }),
        ]);
    }

    return NextResponse.redirect(destination, 307);
}
