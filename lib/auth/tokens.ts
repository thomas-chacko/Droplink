import crypto from "crypto";
import type { UserRole } from "@/constants/enums";
import { env } from "@/lib/env";
import { generateAccessToken, generateRefreshToken, getTokenExpiryDate } from "@/lib/jwt";
import { getClientIp } from "@/lib/rate-limit";
import RefreshTokenModel from "@/server/models/RefreshToken";
import VerificationTokenModel from "@/server/models/VerificationToken";

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;
const TEN_MINUTES_MS = 10 * 60 * 1000;
const ONE_HOUR_MS = 60 * 60 * 1000;

export function hmacHash(value: string, secret: string): string {
    return crypto.createHmac("sha256", secret).update(value).digest("hex");
}

export function hashRefreshToken(token: string): string {
    return hmacHash(token, env.JWT_REFRESH_SECRET);
}

export function hashEmailVerifyCode(userId: string, code: string): string {
    return hmacHash(`${userId}:${code}`, env.EMAIL_VERIFY_SECRET);
}

export function hashPasswordResetToken(rawToken: string): string {
    return hmacHash(rawToken, env.PASSWORD_RESET_SECRET);
}

export async function issueSessionTokens(
    user: { _id: unknown; role: UserRole },
    request: Request,
    familyId?: string
) {
    const userId = String(user._id);
    const activeFamilyId = familyId ?? crypto.randomUUID();

    const accessToken = generateAccessToken({ userId, role: user.role });
    const refreshToken = generateRefreshToken({ userId, familyId: activeFamilyId });
    const tokenHash = hashRefreshToken(refreshToken);

    await RefreshTokenModel.create({
        userId,
        tokenHash,
        familyId: activeFamilyId,
        userAgent: request.headers.get("user-agent") ?? undefined,
        ip: getClientIp(request),
        expiresAt: getTokenExpiryDate(refreshToken, THIRTY_DAYS_MS),
    });

    return { accessToken, refreshToken, tokenHash, familyId: activeFamilyId };
}

export async function createEmailVerificationCode(userId: string): Promise<string> {
    const now = new Date();
    await VerificationTokenModel.updateMany(
        { userId, type: "email", usedAt: { $exists: false } },
        { $set: { usedAt: now } }
    );

    const code = crypto.randomInt(100000, 1000000).toString();
    await VerificationTokenModel.create({
        userId,
        type: "email",
        tokenHash: hashEmailVerifyCode(userId, code),
        attempts: 0,
        expiresAt: new Date(now.getTime() + TEN_MINUTES_MS),
    });

    return code;
}

export async function createPasswordResetToken(userId: string): Promise<string> {
    const now = new Date();
    await VerificationTokenModel.updateMany(
        { userId, type: "reset", usedAt: { $exists: false } },
        { $set: { usedAt: now } }
    );

    const rawToken = crypto.randomBytes(32).toString("hex");
    await VerificationTokenModel.create({
        userId,
        type: "reset",
        tokenHash: hashPasswordResetToken(rawToken),
        attempts: 0,
        expiresAt: new Date(now.getTime() + ONE_HOUR_MS),
    });

    return rawToken;
}
