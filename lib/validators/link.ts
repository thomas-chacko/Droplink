import { z } from "zod";

const linkFieldsSchema = z.object({
    title: z.string().trim().min(1).max(100),
    url: z.string().trim().min(1).max(2048),
    description: z.string().trim().max(255).optional(),
    icon: z.string().trim().max(255).optional(),
    order: z.number().int().min(0).optional(),
    isActive: z.boolean().optional(),
});

// Owner and counters (userId, clickCount, ...) are stripped, never written from the body.
export const createLinkSchema = linkFieldsSchema;
export const updateLinkSchema = linkFieldsSchema.partial();
