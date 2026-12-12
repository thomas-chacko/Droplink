import { z } from "zod";

// Empty strings from `KEY=` lines in .env files count as unset.
const optionalString = z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.string().min(1).optional()
);

// Server-only. Extend this schema as later phases introduce new variables.
const envSchema = z.object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3333"),

    MONGODB_URI: z.string().min(1),

    JWT_ACCESS_SECRET: z.string().min(32, "must be at least 32 characters (openssl rand -base64 48)"),
    JWT_REFRESH_SECRET: z.string().min(32, "must be at least 32 characters (openssl rand -base64 48)"),
    JWT_ACCESS_EXPIRES_IN: z.string().default("15m"),
    JWT_REFRESH_EXPIRES_IN: z.string().default("30d"),

    EMAIL_VERIFY_SECRET: z.string().min(32, "must be at least 32 characters (openssl rand -base64 48)"),
    PASSWORD_RESET_SECRET: z.string().min(32, "must be at least 32 characters (openssl rand -base64 48)"),

    // Email (Mailpit locally, Brevo SMTP in production)
    SMTP_HOST: z.string().min(1).default("localhost"),
    SMTP_PORT: z.coerce.number().int().positive().default(1025),
    SMTP_USER: optionalString,
    SMTP_PASS: optionalString,
    EMAIL_FROM: z.string().min(1).default("Droplink <noreply@droplink.local>"),

    // Optional Google OAuth
    GOOGLE_CLIENT_ID: optionalString,
    GOOGLE_CLIENT_SECRET: optionalString,

    // Cron jobs
    CRON_SECRET: optionalString,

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
