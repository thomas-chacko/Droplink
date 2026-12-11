import crypto from "crypto";
import jwt from "jsonwebtoken";
import { env } from "@/lib/env";
import type { UserRole } from "@/constants/enums";

export interface AccessTokenPayload {
    userId: string;
    role: UserRole;
}

export interface RefreshTokenPayload {
    userId: string;
    familyId: string;
    jti: string;
}

export const generateAccessToken = ({ userId, role }: AccessTokenPayload) => {
    return jwt.sign({ userId, role }, env.JWT_ACCESS_SECRET, {
        expiresIn: env.JWT_ACCESS_EXPIRES_IN as jwt.SignOptions["expiresIn"],
    });
};

export const verifyAccessToken = (token: string): AccessTokenPayload | null => {
    try {
        const payload = jwt.verify(token, env.JWT_ACCESS_SECRET);
        if (typeof payload !== "object" || typeof payload.userId !== "string" || typeof payload.role !== "string") {
            return null;
        }
        return { userId: payload.userId, role: payload.role as UserRole };
    } catch {
        return null;
    }
};

export const generateRefreshToken = ({ userId, familyId }: { userId: string; familyId: string }) => {
    return jwt.sign({ userId, familyId, jti: crypto.randomUUID() }, env.JWT_REFRESH_SECRET, {
        expiresIn: env.JWT_REFRESH_EXPIRES_IN as jwt.SignOptions["expiresIn"],
    });
};

export const verifyRefreshToken = (token: string): RefreshTokenPayload | null => {
    try {
        const payload = jwt.verify(token, env.JWT_REFRESH_SECRET);
        if (
            typeof payload !== "object" ||
            typeof payload.userId !== "string" ||
            typeof payload.familyId !== "string" ||
            typeof payload.jti !== "string"
        ) {
            return null;
        }
        return { userId: payload.userId, familyId: payload.familyId, jti: payload.jti };
    } catch {
        return null;
    }
};

export const getTokenExpiryDate = (token: string, fallbackMs: number): Date => {
    const decoded = jwt.decode(token);
    const exp = typeof decoded === "object" && decoded !== null ? decoded.exp : undefined;
    return exp ? new Date(exp * 1000) : new Date(Date.now() + fallbackMs);
};
