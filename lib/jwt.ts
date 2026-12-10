import jwt from "jsonwebtoken";
import { env } from "@/lib/env";

export const generateToken = (userId: string) => {
    return jwt.sign({ userId }, env.JWT_SECRET, {
        expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"],
    })
}

export const verifyToken = (token: string) => {
    try {
        return jwt.verify(token, env.JWT_SECRET);
    } catch (error) {
        return null;
    }
}
