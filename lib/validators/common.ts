import { isValidObjectId } from "mongoose";
import { z } from "zod";

export const objectIdSchema = z
    .string()
    .refine((value) => isValidObjectId(value), "Invalid ID format");

export const paginationSchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    q: z.string().trim().max(100).optional(),
});

export async function parseBody<T extends z.ZodType>(request: Request, schema: T): Promise<z.infer<T>> {
    const body = await request.json().catch(() => ({}));
    return schema.parse(body);
}
