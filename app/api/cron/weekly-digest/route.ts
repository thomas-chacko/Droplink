import { NextRequest } from "next/server";
import { Types } from "mongoose";
import { normalizeReferrerSource } from "@/lib/analytics";
import { recordCronRun } from "@/lib/cron-status";
import { sendEmail } from "@/lib/email";
import { downgradeIfExpired, getEffectivePlanKey } from "@/lib/entitlements";
import { env } from "@/lib/env";
import { handleError, unauthorized } from "@/lib/errors";
import { getFeatureGates } from "@/lib/feature-gates";
import { ok } from "@/lib/response";
import connectDB from "@/server/db/connection";
import ClickEventModel from "@/server/models/ClickEvent";
import LinkModel from "@/server/models/Link";
import UserModel from "@/server/models/User";
import ViewEventModel from "@/server/models/ViewEvent";

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });

function escapeHtml(value: string): string {
    return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function formatCountryName(code?: string | null): string {
    if (!code) return "Unknown";
    try {
        return regionNames.of(code.toUpperCase()) || code.toUpperCase();
    } catch {
        return code.toUpperCase();
    }
}

function formatDelta(current: number, previous: number): string {
    if (previous === 0) {
        return current > 0 ? "+100% vs prev week" : "0% vs prev week";
    }
    const pct = Math.round(((current - previous) / previous) * 100);
    return `${pct >= 0 ? "+" : ""}${pct}% vs prev week`;
}

export async function GET(request: NextRequest) {
    try {
        const authHeader = request.headers.get("authorization");
        if (!env.CRON_SECRET || authHeader !== `Bearer ${env.CRON_SECRET}`) {
            throw unauthorized("Unauthorized cron request", "UNAUTHORIZED");
        }

        await connectDB();
        const now = new Date();
        const sevenDaysAgo = new Date(now.getTime() - 7 * 86400_000);
        const fourteenDaysAgo = new Date(now.getTime() - 14 * 86400_000);

        const featureGates = await getFeatureGates();
        const digestIsFree = featureGates.features.weeklyDigest === "free";

        const candidates = await UserModel.find({
            ...(digestIsFree ? {} : { plan: { $ne: "free" } }),
            emailVerified: true,
            status: "active",
            deletedAt: { $exists: false },
            "settings.weeklyDigest": { $ne: false },
        }).select("email username name plan planExpiresAt trialEndsAt limitOverrides");

        let sentCount = 0;
        let skippedCount = 0;

        for (const user of candidates) {
            await downgradeIfExpired(user);
            if (!digestIsFree && getEffectivePlanKey(user) === "free") {
                skippedCount++;
                continue;
            }

            const userId = new Types.ObjectId(String(user._id));
            const [
                views,
                prevViews,
                clicks,
                prevClicks,
                uniqueVisitorsAgg,
                topLinksAgg,
                referrersAgg,
                countriesAgg,
                devicesAgg,
                browsersAgg,
                dailyViewsAgg,
            ] = await Promise.all([
                ViewEventModel.countDocuments({ userId, createdAt: { $gte: sevenDaysAgo } }),
                ViewEventModel.countDocuments({ userId, createdAt: { $gte: fourteenDaysAgo, $lt: sevenDaysAgo } }),
                ClickEventModel.countDocuments({ userId, createdAt: { $gte: sevenDaysAgo } }),
                ClickEventModel.countDocuments({ userId, createdAt: { $gte: fourteenDaysAgo, $lt: sevenDaysAgo } }),
                ViewEventModel.aggregate<{ count: number }>([
                    { $match: { userId, createdAt: { $gte: sevenDaysAgo }, visitorHash: { $exists: true, $ne: null } } },
                    { $group: { _id: "$visitorHash" } },
                    { $count: "count" },
                ]),
                ClickEventModel.aggregate<{ _id: Types.ObjectId; clicks: number }>([
                    { $match: { userId, createdAt: { $gte: sevenDaysAgo } } },
                    { $group: { _id: "$linkId", clicks: { $sum: 1 } } },
                    { $sort: { clicks: -1 } },
                    { $limit: 5 },
                ]),
                ViewEventModel.aggregate<{ _id: string | null; views: number }>([
                    { $match: { userId, createdAt: { $gte: sevenDaysAgo } } },
                    { $group: { _id: "$referrer", views: { $sum: 1 } } },
                ]),
                ViewEventModel.aggregate<{ _id: string | null; views: number }>([
                    { $match: { userId, createdAt: { $gte: sevenDaysAgo }, country: { $exists: true, $ne: null } } },
                    { $group: { _id: "$country", views: { $sum: 1 } } },
                    { $sort: { views: -1 } },
                    { $limit: 5 },
                ]),
                ViewEventModel.aggregate<{ _id: string | null; count: number }>([
                    { $match: { userId, createdAt: { $gte: sevenDaysAgo } } },
                    { $group: { _id: "$device", count: { $sum: 1 } } },
                    { $sort: { count: -1 } },
                ]),
                ViewEventModel.aggregate<{ _id: string | null; count: number }>([
                    { $match: { userId, createdAt: { $gte: sevenDaysAgo } } },
                    { $group: { _id: "$browser", count: { $sum: 1 } } },
                    { $sort: { count: -1 } },
                    { $limit: 3 },
                ]),
                ViewEventModel.aggregate<{ _id: string; views: number }>([
                    { $match: { userId, createdAt: { $gte: sevenDaysAgo } } },
                    { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, views: { $sum: 1 } } },
                    { $sort: { views: -1 } },
                    { $limit: 1 },
                ]),
            ]);

            if (views === 0 && clicks === 0) {
                skippedCount++;
                continue;
            }

            const uniqueVisitors = uniqueVisitorsAgg[0]?.count ?? views;
            const ctr = views > 0 ? ((clicks / views) * 100).toFixed(1) : "0.0";
            const viewsDelta = formatDelta(views, prevViews);
            const clicksDelta = formatDelta(clicks, prevClicks);

            // Resolve top 5 link titles
            const linkIds = topLinksAgg.map((l) => l._id);
            const linkDocs = linkIds.length
                ? await LinkModel.find({ _id: { $in: linkIds } })
                      .select("_id title")
                      .lean<{ _id: Types.ObjectId; title: string }[]>()
                : [];
            const titleMap = new Map(linkDocs.map((d) => [String(d._id), d.title]));
            const topLinks = topLinksAgg.map((l) => ({
                title: titleMap.get(String(l._id)) || "Untitled link",
                clicks: l.clicks,
                share: clicks > 0 ? Math.round((l.clicks / clicks) * 100) : 0,
            }));

            // Merge normalized referrers
            const mergedRefs = new Map<string, number>();
            for (const r of referrersAgg) {
                const source = normalizeReferrerSource(r._id);
                mergedRefs.set(source, (mergedRefs.get(source) ?? 0) + r.views);
            }
            const topReferrers = Array.from(mergedRefs.entries())
                .map(([source, count]) => ({
                    source,
                    views: count,
                    share: views > 0 ? Math.round((count / views) * 100) : 0,
                }))
                .sort((a, b) => b.views - a.views)
                .slice(0, 5);

            const topCountries = countriesAgg.map((c) => ({
                name: formatCountryName(c._id),
                views: c.views,
            }));

            const deviceSummary = devicesAgg
                .map((d) => `${(d._id || "other").toUpperCase()}: ${views > 0 ? Math.round((d.count / views) * 100) : 0}%`)
                .join(" · ");

            const browserSummary = browsersAgg
                .map((b) => `${b._id || "Other"} (${b.count})`)
                .join(" · ");

            const bestDay = dailyViewsAgg[0]
                ? `${dailyViewsAgg[0]._id} (${dailyViewsAgg[0].views} views)`
                : "—";

            const baseUrl = env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
            const analyticsUrl = `${baseUrl}/dashboard/analytics`;
            const settingsUrl = `${baseUrl}/dashboard/settings`;
            const displayName = user.name || `@${user.username}`;
            const safeDisplayName = escapeHtml(displayName);

            const topLinksRowsHtml = topLinks.length
                ? topLinks
                      .map(
                          (l) => `
                            <tr>
                                <td style="padding:8px 12px;border-bottom:1px solid #e5e7eb;color:#111827;">${escapeHtml(l.title)}</td>
                                <td style="padding:8px 12px;border-bottom:1px solid #e5e7eb;color:#111827;font-weight:600;text-align:right;">${l.clicks} (${l.share}%)</td>
                            </tr>`
                      )
                      .join("")
                : `<tr><td colspan="2" style="padding:8px 12px;color:#6b7280;">No link clicks recorded</td></tr>`;

            const topReferrersRowsHtml = topReferrers.length
                ? topReferrers
                      .map(
                          (r) => `
                            <tr>
                                <td style="padding:8px 12px;border-bottom:1px solid #e5e7eb;color:#111827;">${escapeHtml(r.source)}</td>
                                <td style="padding:8px 12px;border-bottom:1px solid #e5e7eb;color:#111827;font-weight:600;text-align:right;">${r.views} (${r.share}%)</td>
                            </tr>`
                      )
                      .join("")
                : `<tr><td colspan="2" style="padding:8px 12px;color:#6b7280;">Direct / no referrer data</td></tr>`;

            const topCountriesRowsHtml = topCountries.length
                ? topCountries
                      .map(
                          (c) => `
                            <tr>
                                <td style="padding:8px 12px;border-bottom:1px solid #e5e7eb;color:#111827;">${escapeHtml(c.name)}</td>
                                <td style="padding:8px 12px;border-bottom:1px solid #e5e7eb;color:#111827;font-weight:600;text-align:right;">${c.views}</td>
                            </tr>`
                      )
                      .join("")
                : `<tr><td colspan="2" style="padding:8px 12px;color:#6b7280;">No country data recorded</td></tr>`;

            await sendEmail({
                to: user.email,
                subject: `Your Weekly Droplink Report — ${views} views & ${clicks} clicks`,
                text: [
                    `Hi ${displayName},`,
                    "",
                    "Weekly Droplink Report (Last 7 Days):",
                    `- Profile Views: ${views} (${viewsDelta})`,
                    `- Unique Visitors: ${uniqueVisitors}`,
                    `- Link Clicks: ${clicks} (${clicksDelta})`,
                    `- Click-Through Rate (CTR): ${ctr}%`,
                    `- Best Day: ${bestDay}`,
                    `- Devices: ${deviceSummary || "—"}`,
                    `- Top Browsers: ${browserSummary || "—"}`,
                    "",
                    "Top Links:",
                    ...(topLinks.length ? topLinks.map((l) => `  • ${l.title}: ${l.clicks} clicks (${l.share}%)`) : ["  • None"]),
                    "",
                    "Top Referrers:",
                    ...(topReferrers.length ? topReferrers.map((r) => `  • ${r.source}: ${r.views} views (${r.share}%)`) : ["  • Direct"]),
                    "",
                    "Top Countries:",
                    ...(topCountries.length ? topCountries.map((c) => `  • ${c.name}: ${c.views} views`) : ["  • None"]),
                    "",
                    `Full Analytics & CSV Export: ${analyticsUrl}`,
                    `Manage Digest Settings: ${settingsUrl}`,
                ].join("\n"),
                html: `
                    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;max-width:600px;margin:0 auto;padding:28px 24px;background:#ffffff;color:#111827;border:1px solid #e5e7eb;border-radius:12px;">
                        <h1 style="margin:0 0 6px;font-size:20px;color:#111827;">Weekly Droplink Report</h1>
                        <p style="margin:0 0 20px;color:#4b5563;font-size:14px;line-height:1.5;">
                            Hi <strong>${safeDisplayName}</strong>, here is your 7-day performance breakdown for <strong>droplink/${escapeHtml(user.username)}</strong>.
                        </p>

                        <table style="width:100%;border-collapse:collapse;margin-bottom:20px;font-size:14px;border:1px solid #e5e7eb;">
                            <tr>
                                <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;color:#6b7280;">Profile Views</td>
                                <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;font-weight:700;color:#111827;text-align:right;">${views} <span style="font-weight:400;font-size:12px;color:#6b7280;">(${viewsDelta})</span></td>
                            </tr>
                            <tr>
                                <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;color:#6b7280;">Unique Visitors</td>
                                <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;font-weight:700;color:#111827;text-align:right;">${uniqueVisitors}</td>
                            </tr>
                            <tr>
                                <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;color:#6b7280;">Link Clicks</td>
                                <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;font-weight:700;color:#111827;text-align:right;">${clicks} <span style="font-weight:400;font-size:12px;color:#6b7280;">(${clicksDelta})</span></td>
                            </tr>
                            <tr>
                                <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;color:#6b7280;">Click-Through Rate (CTR)</td>
                                <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;font-weight:700;color:#111827;text-align:right;">${ctr}%</td>
                            </tr>
                            <tr>
                                <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;color:#6b7280;">Best Day</td>
                                <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;font-weight:600;color:#111827;text-align:right;">${escapeHtml(bestDay)}</td>
                            </tr>
                            <tr>
                                <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;color:#6b7280;">Devices</td>
                                <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;font-weight:600;color:#111827;text-align:right;">${escapeHtml(deviceSummary || "—")}</td>
                            </tr>
                            <tr>
                                <td style="padding:10px 12px;color:#6b7280;">Top Browsers</td>
                                <td style="padding:10px 12px;font-weight:600;color:#111827;text-align:right;">${escapeHtml(browserSummary || "—")}</td>
                            </tr>
                        </table>

                        <h3 style="margin:0 0 8px;font-size:14px;color:#111827;">Top Links</h3>
                        <table style="width:100%;border-collapse:collapse;margin-bottom:20px;font-size:13px;border:1px solid #e5e7eb;">
                            ${topLinksRowsHtml}
                        </table>

                        <h3 style="margin:0 0 8px;font-size:14px;color:#111827;">Top Referrers</h3>
                        <table style="width:100%;border-collapse:collapse;margin-bottom:20px;font-size:13px;border:1px solid #e5e7eb;">
                            ${topReferrersRowsHtml}
                        </table>

                        <h3 style="margin:0 0 8px;font-size:14px;color:#111827;">Top Countries</h3>
                        <table style="width:100%;border-collapse:collapse;margin-bottom:24px;font-size:13px;border:1px solid #e5e7eb;">
                            ${topCountriesRowsHtml}
                        </table>

                        <div style="margin-bottom:20px;">
                            <a href="${analyticsUrl}" style="display:inline-block;padding:11px 20px;background:#111827;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;font-size:14px;">Open Full Analytics &amp; CSV Export</a>
                        </div>

                        <p style="margin:0;padding-top:14px;border-top:1px solid #e5e7eb;font-size:12px;color:#6b7280;">
                            You&apos;re receiving this Pro weekly digest because it&apos;s enabled in your <a href="${settingsUrl}" style="color:#4b5563;">Settings</a>.
                        </p>
                    </div>
                `,
            });

            sentCount++;
        }

        await recordCronRun("weekly-digest", { sentCount, skippedCount });

        return ok({ sentCount, skippedCount }, "Weekly digest cron completed");
    } catch (error) {
        return handleError(error);
    }
}
