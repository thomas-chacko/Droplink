import { ZodError } from "zod";
import { fail } from "@/lib/response";

export class AppError extends Error {
    constructor(
        message: string,
        public status = 400,
        public code?: string,
        public errors?: unknown
    ) {
        super(message);
        this.name = "AppError";
    }
}

export const badRequest = (message = "Bad request", code?: string) => new AppError(message, 400, code);
export const unauthorized = (message = "Unauthorized", code?: string) => new AppError(message, 401, code);
export const forbidden = (message = "Forbidden", code?: string) => new AppError(message, 403, code);
export const notFound = (message = "Not found", code?: string) => new AppError(message, 404, code);
export const conflict = (message = "Conflict", code?: string) => new AppError(message, 409, code);

// Single place that turns any thrown value into a safe JSON response.
export function handleError(error: unknown) {
    if (error instanceof AppError) {
        return fail(error.message, error.status, { code: error.code, errors: error.errors });
    }

    if (error instanceof ZodError) {
        const errors = error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
        }));
        return fail("Validation failed", 422, { code: "VALIDATION_ERROR", errors });
    }

    // Mongo duplicate key
    if (typeof error === "object" && error !== null && (error as { code?: number }).code === 11000) {
        return fail("Resource already exists", 409, { code: "DUPLICATE" });
    }

    console.error("Unhandled error:", error);
    const message =
        process.env.NODE_ENV === "production" || !(error instanceof Error)
            ? "Internal Server Error"
            : error.message;
    return fail(message, 500, { code: "INTERNAL_ERROR" });
}
