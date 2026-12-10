import { z } from "zod";

// Empty strings from `KEY=` lines in .env files count as unset.
const optionalString = z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.string().min(1).optional()
);

// Server-only. Extend this schema as later phases introduce new variables.
const envSchema = z.object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),

    MONGODB_URI: z.string().min(1),

    JWT_SECRET: z.string().min(32, "must be at least 32 characters (openssl rand -base64 48)"),
    JWT_EXPIRES_IN: z.string().default("7d"),

    // Only needed by /api/upload; uploads fail until these are set.
    CLOUDINARY_CLOUD_NAME: optionalString,
    CLOUDINARY_API_KEY: optionalString,
    CLOUDINARY_API_SECRET: optionalString,
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
    const details = parsed.error.issues
        .map((issue) => `  - ${issue.path.join(".")}: ${issue.message}`)
        .join("\n");
    throw new Error(`Invalid environment variables:\n${details}\nSee .env.example`);
}

export const env = parsed.data;
