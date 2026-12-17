import { z } from "zod";
import { BACKGROUND_EFFECT_KEYS, BUTTON_STYLE_KEYS } from "@/lib/theme-presets";
import { usernameSchema } from "@/lib/validators/auth";

const optionalUrl = z.union([z.url().max(2048), z.literal("")]).optional();

export const themeSchema = z.object({
    bgColor: z.string().max(30).optional(),
    textColor: z.string().max(30).optional(),
    bgStyle: z.enum(["light", "dark", "gradient", "image"]).optional(),
    buttonStyle: z.enum(BUTTON_STYLE_KEYS).optional(),
    backgroundEffect: z.enum(BACKGROUND_EFFECT_KEYS).optional(),
    fontFamily: z.string().max(80).optional(),
    backgroundImage: optionalUrl,
    backgroundOverlay: z.number().min(0).max(90).optional(),
    backgroundBlur: z.number().min(0).max(20).optional(),
    gradient: z.string().max(120).optional(),
});

// Only self-editable settings; customDomain is added in Phase 6.
export const settingsSchema = z.object({
    isPublic: z.boolean(),
    hideBranding: z.boolean(),
    weeklyDigest: z.boolean(),
    seoTitle: z.string().trim().max(70),
    seoDescription: z.string().trim().max(160),
    ogImage: optionalUrl,
}).partial();

// Unknown keys (role, plan, password, status, ...) are stripped, never written.
export const updateUserSchema = z.object({
    username: usernameSchema.optional(),
    name: z.union([z.string().trim().min(3).max(30), z.literal("")]).optional(),
    bio: z.string().trim().max(300).optional(),
    location: z.string().trim().max(100).optional(),
    avatar: optionalUrl,
    coverImage: optionalUrl,
    socialLinks: z.record(z.string().max(30), z.string().max(2048)).optional(),
    theme: themeSchema.optional(),
    settings: settingsSchema.optional(),
});
