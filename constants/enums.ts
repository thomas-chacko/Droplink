// Single source of truth for enum values shared by models and types.

export const USER_ROLES = ["user", "admin", "superadmin"] as const;
export const USER_STATUSES = ["active", "suspended", "banned", "pending"] as const;
export const PLAN_KEYS = ["free", "pro", "business"] as const;
export const LINK_TYPES = [
    "link",
    "header",
    "social",
    "email",
    "phone",
    "youtube",
    "spotify",
    "whatsapp",
    "upi",
] as const;

export const PAYMENT_PROVIDERS = ["razorpay", "stripe", "manual"] as const; // manual = admin grant
export const BILLING_INTERVALS = ["month", "year"] as const;
export const SUBSCRIPTION_STATUSES = ["trialing", "active", "past_due", "canceled", "expired"] as const;
export const PAYMENT_STATUSES = ["pending", "succeeded", "failed", "refunded", "partially_refunded"] as const;
export const INVOICE_STATUSES = ["draft", "open", "paid", "void", "uncollectible"] as const;
export const COUPON_TYPES = ["percent", "fixed"] as const;
export const WEBHOOK_STATUSES = ["received", "processed", "failed"] as const;

export const TOKEN_TYPES = ["email", "reset"] as const;
export const REPORT_TARGETS = ["user", "link"] as const;
export const REPORT_REASONS = ["spam", "phishing", "adult", "illegal", "impersonation", "other"] as const;
export const REPORT_STATUSES = ["open", "reviewing", "resolved", "dismissed"] as const;
export const TICKET_STATUSES = ["open", "pending", "resolved", "closed"] as const;
export const TICKET_PRIORITIES = ["low", "normal", "high", "urgent"] as const;
export const ANNOUNCEMENT_TYPES = ["info", "success", "warning"] as const;
export const ANNOUNCEMENT_AUDIENCES = ["all", ...PLAN_KEYS] as const;
export const DOMAIN_STATUSES = ["pending", "verified", "failed"] as const;
export const TEAM_ROLES = ["owner", "editor", "viewer"] as const;
export const TEAM_MEMBER_STATUSES = ["invited", "active", "removed"] as const;

export type UserRole = (typeof USER_ROLES)[number];
export type UserStatus = (typeof USER_STATUSES)[number];
export type PlanKey = (typeof PLAN_KEYS)[number];
export type LinkType = (typeof LINK_TYPES)[number];

export const ADMIN_ROLES: readonly UserRole[] = ["admin", "superadmin"];

export const FREE_MAX_LINKS = 6;
