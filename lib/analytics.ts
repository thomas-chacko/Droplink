import crypto from "crypto";
import { getLimits, type UserEntitlementLike } from "@/lib/entitlements";
import { env } from "@/lib/env";

const BOT_PATTERN =
    /bot|crawl|spider|slurp|mediapartners|facebookexternalhit|whatsapp|telegrambot|twitterbot|linkedinbot|slackbot|discordbot|pinterest|lighthouse|headlesschrome|phantomjs|puppeteer|playwright|curl\/|wget\/|python-requests|go-http-client|axios\//i;

export function isBotUserAgent(ua: string): boolean {
    if (!ua || ua.trim().length === 0) return true;
    return BOT_PATTERN.test(ua);
}

export function getVisitorHash(ip: string, ua: string, date = new Date()): string {
    const dayKey = date.toISOString().slice(0, 10);
    return crypto
        .createHmac("sha256", env.JWT_ACCESS_SECRET)
        .update(`${dayKey}|${ip}|${ua}`)
        .digest("hex")
        .slice(0, 32);
}

export function parseUserAgent(ua: string): { device: string; browser: string; os: string } {
    const lower = ua.toLowerCase();

    let device = "desktop";
    if (/ipad|tablet|playbook|silk|(android(?!.*mobile))/i.test(lower)) {
        device = "tablet";
    } else if (/mobile|iphone|ipod|android.*mobile|blackberry|iemobile|opera mini/i.test(lower)) {
        device = "mobile";
    }

    let browser = "Other";
    if (/edg\//i.test(lower)) browser = "Edge";
    else if (/opr\/|opera/i.test(lower)) browser = "Opera";
    else if (/chrome|crios/i.test(lower)) browser = "Chrome";
    else if (/firefox|fxios/i.test(lower)) browser = "Firefox";
    else if (/safari/i.test(lower)) browser = "Safari";

    let os = "Other";
    if (/iphone|ipad|ipod/i.test(lower)) os = "iOS";
    else if (/android/i.test(lower)) os = "Android";
    else if (/windows/i.test(lower)) os = "Windows";
    else if (/mac os|macintosh/i.test(lower)) os = "macOS";
    else if (/linux/i.test(lower)) os = "Linux";

    return { device, browser, os };
}

export function normalizeReferrerSource(rawHost?: string | null): string {
    const raw = (rawHost || "").trim().toLowerCase().replace(/^www\./, "");
    if (!raw || raw === "direct") return "Direct";

    if (raw === "instagram.com" || raw.endsWith(".instagram.com") || raw === "instagr.am") return "Instagram";
    if (raw === "wa.me" || raw.includes("whatsapp.com")) return "WhatsApp";
    if (raw === "t.co" || raw === "x.com" || raw.endsWith(".x.com") || raw.includes("twitter.com")) return "X / Twitter";
    if (raw === "facebook.com" || raw.endsWith(".facebook.com") || raw === "fb.com" || raw === "fb.me") return "Facebook";
    if (raw === "youtube.com" || raw.endsWith(".youtube.com") || raw === "youtu.be") return "YouTube";
    if (raw === "t.me" || raw.includes("telegram.me") || raw.includes("telegram.org")) return "Telegram";
    if (raw === "linkedin.com" || raw.endsWith(".linkedin.com") || raw === "lnkd.in") return "LinkedIn";
    if (raw === "discord.com" || raw === "discord.gg") return "Discord";
    if (raw === "tiktok.com" || raw.endsWith(".tiktok.com")) return "TikTok";
    if (raw.startsWith("google.") || raw.includes(".google.")) return "Google";

    return raw;
}

export function extractReferrerHost(rawReferrer?: string | null): string {
    if (!rawReferrer) return "Direct";
    try {
        const parsed = new URL(rawReferrer);
        return parsed.hostname.replace(/^www\./, "") || "Direct";
    } catch {
        return "Direct";
    }
}

export function extractCountry(request: Request): string | undefined {
    const vercel = request.headers.get("x-vercel-ip-country")?.trim().toUpperCase();
    if (vercel && vercel.length === 2) return vercel;
    const cf = request.headers.get("cf-ipcountry")?.trim().toUpperCase();
    if (cf && cf.length === 2) return cf;
    return undefined;
}

const RANGE_DAYS_MAP: Record<string, number> = {
    "7d": 7,
    "30d": 30,
    "90d": 90,
    "365d": 365,
};

export async function resolveAnalyticsRange(user: UserEntitlementLike, rawRange?: string | null) {
    const limits = await getLimits(user);
    const requestedDays = RANGE_DAYS_MAP[rawRange ?? "7d"] ?? 7;
    const maxDays = Math.max(1, limits.analyticsRetentionDays || 7);
    const effectiveDays = Math.min(requestedDays, maxDays);
    const since = new Date(Date.now() - effectiveDays * 86400_000);

    return {
        requestedDays,
        effectiveDays,
        maxRetentionDays: maxDays,
        clamped: requestedDays > maxDays,
        since,
    };
}
