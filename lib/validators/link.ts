import { z } from "zod";
import { LINK_TYPES } from "@/constants/enums";
import { objectIdSchema } from "@/lib/validators/common";

export function isSafeHttpUrl(value: string): boolean {
    try {
        const parsed = new URL(value);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
        return false;
    }
}

function isValidLinkDestination(type: string, value: string): boolean {
    if (type === "email") {
        const email = value.startsWith("mailto:") ? value.slice(7) : value;
        return z.string().email().safeParse(email).success;
    }
    if (type === "phone") {
        const phone = value.startsWith("tel:") ? value.slice(4) : value;
        return /^[+\d\s().-]{5,25}$/.test(phone);
    }
    return isSafeHttpUrl(value);
}

const optionalDate = z.preprocess(
    (val) => (val === "" || val === undefined ? undefined : val),
    z.union([z.null(), z.coerce.date()]).optional()
);

const baseLinkSchema = z.object({
    title: z.string().trim().min(1, "Title is required").max(100),
    type: z.enum(LINK_TYPES).default("link"),
    url: z.string().trim().max(2048).optional(),
    description: z.string().trim().max(255).optional(),
    icon: z.string().trim().max(255).optional(),
    thumbnail: z
        .union([
            z.string().trim().max(2048).refine(isSafeHttpUrl, "Thumbnail must be an http/https URL"),
            z.literal(""),
        ])
        .optional(),
    order: z.number().int().min(0).optional(),
    isActive: z.boolean().optional(),
    scheduledStart: optionalDate,
    scheduledEnd: optionalDate,
});

// Owner and counters (userId, clickCount, ...) are stripped, never written from the body.
export const createLinkSchema = baseLinkSchema.superRefine((data, ctx) => {
    const type = data.type ?? "link";
    if (type !== "header") {
        if (!data.url) {
            ctx.addIssue({ code: "custom", path: ["url"], message: "URL is required" });
        } else if (!isValidLinkDestination(type, data.url)) {
            ctx.addIssue({
                code: "custom",
                path: ["url"],
                message:
                    type === "email"
                        ? "Please enter a valid email address"
                        : type === "phone"
                          ? "Please enter a valid phone number"
                          : "URL must start with http:// or https://",
            });
        }
    }

    if (data.scheduledStart && data.scheduledEnd && data.scheduledEnd <= data.scheduledStart) {
        ctx.addIssue({
            code: "custom",
            path: ["scheduledEnd"],
            message: "End time must be after start time",
        });
    }
});

export const updateLinkSchema = baseLinkSchema.partial().superRefine((data, ctx) => {
    if (data.url !== undefined && data.url !== "") {
        const type = data.type ?? "link";
        if (type !== "header" && !isValidLinkDestination(type, data.url)) {
            ctx.addIssue({
                code: "custom",
                path: ["url"],
                message:
                    type === "email"
                        ? "Please enter a valid email address"
                        : type === "phone"
                          ? "Please enter a valid phone number"
                          : "URL must start with http:// or https://",
            });
        }
    }

    if (data.scheduledStart && data.scheduledEnd && data.scheduledEnd <= data.scheduledStart) {
        ctx.addIssue({
            code: "custom",
            path: ["scheduledEnd"],
            message: "End time must be after start time",
        });
    }
});

export const reorderLinksSchema = z.object({
    items: z
        .array(
            z.object({
                id: objectIdSchema,
                order: z.number().int().min(0),
            })
        )
        .min(1)
        .max(200),
});
