import { z } from "zod";
import { RESERVED_USERNAMES } from "@/constants/reserved-usernames";

export const usernameSchema = z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9_]{3,30}$/, "Username must be 3-30 characters: letters, numbers, underscores")
    .refine((value) => !RESERVED_USERNAMES.has(value), "This username is reserved");

export const emailSchema = z
    .string()
    .trim()
    .toLowerCase()
    .max(254)
    .email("Please provide a valid email address");

// bcrypt only uses the first 72 bytes, so longer passwords are rejected.
export const passwordSchema = z
    .string()
    .min(6, "Password must be at least 6 characters long")
    .max(72, "Password must be at most 72 characters long");

export const signupSchema = z.object({
    username: usernameSchema,
    email: emailSchema,
    password: passwordSchema,
});

export const loginSchema = z.object({
    email: emailSchema,
    password: z.string().min(1, "Password is required").max(72),
});

export const verifyEmailSchema = z.object({
    code: z.string().trim().regex(/^\d{6}$/, "Verification code must be 6 digits"),
});

export const forgotPasswordSchema = z.object({
    email: emailSchema,
});

export const resetPasswordSchema = z.object({
    token: z.string().trim().min(1, "Reset token is required"),
    password: passwordSchema,
});

export const changePasswordSchema = z.object({
    currentPassword: z.string().min(1, "Current password is required").max(72).optional(),
    newPassword: passwordSchema,
});
