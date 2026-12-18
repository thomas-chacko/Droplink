export type AdminEmailAudience =
    | "single"
    | "inactive_7d"
    | "inactive_14d"
    | "inactive_30d"
    | "zero_links"
    | "free_plan"
    | "pro_plan"
    | "unverified_email"
    | "all_active";

export interface AdminEmailPreset {
    id: string;
    label: string;
    description: string;
    suggestedAudience: AdminEmailAudience;
    subject: string;
    heading: string;
    body: string;
    ctaLabel: string;
    ctaUrl: string;
}

export const ADMIN_EMAIL_PRESETS: AdminEmailPreset[] = [
    {
        id: "welcome",
        label: "Welcome Email",
        description: "Warm onboarding email for new creators",
        suggestedAudience: "all_active",
        subject: "Welcome to Droplink, {{name}}!",
        heading: "Welcome to Droplink",
        body: "Hi {{name}},\n\nYour link-in-bio page (@{{username}}) is live and ready to customize.\n\nAdd your social links, YouTube or Spotify embeds, WhatsApp chat, or UPI Pay Me card in just a few clicks from your dashboard.",
        ctaLabel: "Open Your Dashboard",
        ctaUrl: "/dashboard/links",
    },
    {
        id: "welcome_back",
        label: "Welcome Back (Inactive)",
        description: "Re-engage users who haven't logged in recently",
        suggestedAudience: "inactive_14d",
        subject: "We miss you on Droplink, @{{username}}!",
        heading: "Your Droplink page is waiting",
        body: "Hi {{name}},\n\nIt's been a little while since your last visit! We've added new Rich Interactive Cards — including YouTube & Spotify embeds, WhatsApp click-to-chat, and UPI Pay Me cards — plus new animated themes.\n\nDrop back in to refresh your @{{username}} page and check your latest analytics.",
        ctaLabel: "Update Your Page",
        ctaUrl: "/dashboard",
    },
    {
        id: "finish_setup",
        label: "Finish Setup (0 Links)",
        description: "Nudge creators who signed up but added 0 links",
        suggestedAudience: "zero_links",
        subject: "Add your first link to @{{username}}",
        heading: "You're one step away from going live",
        body: "Hi {{name}},\n\nYour handle @{{username}} is reserved, but you haven't added any links yet.\n\nAdding your Instagram, YouTube, WhatsApp, or portfolio takes less than 60 seconds — and your page will be ready to share everywhere.",
        ctaLabel: "Add Your First Link",
        ctaUrl: "/dashboard/links",
    },
    {
        id: "pro_upgrade",
        label: "Pro Upgrade Nudge",
        description: "Highlight Pro Lifetime perks to Free users",
        suggestedAudience: "free_plan",
        subject: "Unlock full customization on Droplink Pro",
        heading: "Take @{{username}} to the next level",
        body: "Hi {{name}},\n\nUpgrade your @{{username}} page with unlimited links, custom background images & animated effects, 90-day analytics with weekly email digests, and branding removal.\n\nStart a free 14-day Pro trial anytime from your dashboard.",
        ctaLabel: "Explore Pro Features",
        ctaUrl: "/pricing",
    },
    {
        id: "custom",
        label: "Blank Custom Email",
        description: "Write your own subject, message, and button",
        suggestedAudience: "single",
        subject: "Update from Droplink",
        heading: "Hello {{name}},",
        body: "Hi {{name}},\n\nWrite your custom message here. You can use {{username}} and {{name}} placeholders anywhere in the subject, heading, or body.",
        ctaLabel: "Visit Droplink",
        ctaUrl: "/dashboard",
    },
];

function escapeHtml(value: string): string {
    return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

export function interpolateEmailVars(
    text: string,
    vars: { username: string; name?: string | null }
): string {
    const cleanName = vars.name?.trim() || vars.username;
    return text
        .replace(/\{\{\s*username\s*\}\}/gi, vars.username)
        .replace(/\{\{\s*name\s*\}\}/gi, cleanName);
}

export function resolveEmailCtaUrl(rawUrl: string | undefined, appUrl: string): string | null {
    if (!rawUrl) return null;
    const trimmed = rawUrl.trim();
    if (!trimmed) return null;
    if (trimmed.startsWith("/")) {
        return `${appUrl.replace(/\/$/, "")}${trimmed}`;
    }
    try {
        const parsed = new URL(trimmed);
        if (parsed.protocol === "http:" || parsed.protocol === "https:") {
            return parsed.toString();
        }
    } catch {
        return null;
    }
    return null;
}

export function renderAdminCustomEmail(params: {
    subject: string;
    heading: string;
    body: string;
    ctaLabel?: string;
    ctaUrl?: string;
    appUrl: string;
    user: { username: string; name?: string | null };
}) {
    const subject = interpolateEmailVars(params.subject, params.user).trim();
    const heading = interpolateEmailVars(params.heading, params.user).trim();
    const body = interpolateEmailVars(params.body, params.user).trim();
    const ctaLabel = params.ctaLabel ? interpolateEmailVars(params.ctaLabel, params.user).trim() : "";
    const resolvedCtaUrl = resolveEmailCtaUrl(params.ctaUrl, params.appUrl);

    const safeHeading = escapeHtml(heading);
    const paragraphsHtml = body
        .split(/\n{2,}/)
        .map((para) => {
            const lines = escapeHtml(para.trim()).replace(/\n/g, "<br />");
            return `<p style="margin: 0 0 14px; color: #374151; font-size: 15px; line-height: 1.65;">${lines}</p>`;
        })
        .join("");

    const ctaHtml =
        ctaLabel && resolvedCtaUrl
            ? `<p style="margin: 24px 0 6px;">
                <a href="${escapeHtml(resolvedCtaUrl)}" style="display: inline-block; padding: 12px 24px; background: #111827; color: #ffffff; text-decoration: none; font-weight: 600; font-size: 14px; border-radius: 8px;">${escapeHtml(ctaLabel)}</a>
               </p>`
            : "";

    const html = `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; width: 100%; box-sizing: border-box; padding: 28px 28px; background: #ffffff; color: #111827; border: 1px solid #e5e7eb; border-radius: 12px;">
            <div style="padding-bottom: 16px; margin-bottom: 20px; border-bottom: 1px solid #f3f4f6;">
                <span style="font-size: 15px; font-weight: 700; letter-spacing: -0.01em; color: #111827;">Droplink</span>
            </div>
            <h1 style="margin: 0 0 14px; font-size: 22px; font-weight: 700; color: #111827;">${safeHeading}</h1>
            ${paragraphsHtml}
            ${ctaHtml}
            <p style="margin: 28px 0 0; padding-top: 16px; border-top: 1px solid #f3f4f6; font-size: 12px; color: #6b7280;">
                Droplink · Simple Link-in-Bio
            </p>
        </div>
    `;

    const textParts = [heading, "", body];
    if (ctaLabel && resolvedCtaUrl) {
        textParts.push("", `${ctaLabel}: ${resolvedCtaUrl}`);
    }

    return {
        subject,
        text: textParts.join("\n"),
        html,
    };
}
