import { z } from "zod";
import { ANNOUNCEMENT_AUDIENCES, ANNOUNCEMENT_TYPES, PLAN_KEYS } from "@/constants/enums";
import { themeSchema } from "@/lib/validators/user";

const optionalDate = z.preprocess(
    (val) => (val === "" || val === undefined ? undefined : val),
    z.union([z.null(), z.coerce.date()]).optional()
);

export const announcementSchema = z.object({
    title: z.string().trim().min(1).max(120),
    body: z.string().trim().min(1).max(1000),
    type: z.enum(ANNOUNCEMENT_TYPES).default("info"),
    audience: z.enum(ANNOUNCEMENT_AUDIENCES).default("all"),
    isActive: z.boolean().default(true),
    startsAt: optionalDate,
    endsAt: optionalDate,
});

const priceSchema = z.object({
    currency: z.string().trim().toUpperCase().length(3),
    monthly: z.number().int().min(0),
    yearly: z.number().int().min(0),
    regions: z.array(z.string().trim().min(1)).default([]),
});

const limitsSchema = z.object({
    maxLinks: z.number().int().min(-1),
    maxTeamSeats: z.number().int().min(1),
    analyticsRetentionDays: z.number().int().min(1),
    canSchedule: z.boolean(),
    canRemoveBranding: z.boolean(),
    premiumThemes: z.boolean(),
    apiAccess: z.boolean(),
});

export const planInputSchema = z.object({
    key: z.enum(PLAN_KEYS),
    name: z.string().trim().min(1).max(60),
    description: z.string().trim().max(300).optional(),
    features: z.array(z.string().trim().min(1)).default([]),
    limits: limitsSchema,
    prices: z.array(priceSchema).default([]),
    trialDays: z.number().int().min(0).max(365).default(0),
    isActive: z.boolean().default(true),
    sortOrder: z.number().int().min(0).default(0),
});

export const adminThemeSchema = z.object({
    name: z.string().trim().min(1).max(60),
    slug: z
        .string()
        .trim()
        .toLowerCase()
        .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens"),
    previewImage: z.string().trim().max(2048).optional(),
    config: themeSchema.default({}),
    isPremium: z.boolean().default(false),
    isActive: z.boolean().default(true),
    sortOrder: z.number().int().min(0).default(0),
});
