import type { NextRequest } from "next/server";
import { isValidObjectId } from "mongoose";
import type { UserRole, UserStatus } from "@/constants/enums";
import { forbidden, unauthorized } from "@/lib/errors";
import { SESSION_COOKIE } from "@/lib/auth/session";
import { verifyAccessToken } from "@/lib/jwt";
import connectDB from "@/server/db/connection";
import UserModel from "@/server/models/User";

export interface AuthContext {
    userId: string;
    role: UserRole;
}

const BLOCKED_STATUSES: UserStatus[] = ["suspended", "banned"];

export const isBlocked = (status: UserStatus) => BLOCKED_STATUSES.includes(status);

// Role and status come from the DB on every request, so a demoted or blocked user loses access before the token expires.
export async function requireAuth(request: NextRequest): Promise<AuthContext> {
    const token = request.cookies.get(SESSION_COOKIE)?.value;
    const payload = token ? verifyAccessToken(token) : null;

    if (!payload || !isValidObjectId(payload.userId)) {
        throw unauthorized("Unauthorized", "UNAUTHORIZED");
    }

    await connectDB();

    // Not .lean(): Mongoose fills defaults for users saved before role/status existed.
    const user = await UserModel.findById(payload.userId).select("role status deletedAt");
    if (!user || user.deletedAt) {
        throw unauthorized("Unauthorized", "UNAUTHORIZED");
    }

    if (isBlocked(user.status)) {
        throw forbidden("Account is not allowed to access this service", "ACCOUNT_BLOCKED");
    }

    return { userId: user._id.toString(), role: user.role };
}

export function requireRole(auth: AuthContext, roles: readonly UserRole[]) {
    if (!roles.includes(auth.role)) {
        throw forbidden("Forbidden", "FORBIDDEN");
    }
}
