import jwt from "jsonwebtoken";
import { env } from "@/lib/env";
import type { UserRole } from "@/constants/enums";

export interface TokenPayload {
    userId: string;
    role: UserRole;
}

export const generateToken = ({ userId, role }: TokenPayload) => {
    return jwt.sign({ userId, role }, env.JWT_SECRET, {
        expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"],
    })
}

export const verifyToken = (token: string): TokenPayload | null => {
    try {
        const payload = jwt.verify(token, env.JWT_SECRET);
        if (typeof payload !== "object" || typeof payload.userId !== "string" || typeof payload.role !== "string") {
            return null;
        }
        return { userId: payload.userId, role: payload.role as UserRole };
    } catch {
        return null;
    }
}
