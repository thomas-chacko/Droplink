import type { NextRequest } from "next/server";
import type { AuthContext } from "@/lib/auth/guards";
import { getClientIp } from "@/lib/rate-limit";
import AuditLogModel from "@/server/models/AuditLog";

interface WriteAuditLogParams {
    auth: AuthContext;
    request: NextRequest | Request;
    action: string;
    targetType: string;
    targetId?: string;
    before?: unknown;
    after?: unknown;
}

export async function writeAuditLog({
    auth,
    request,
    action,
    targetType,
    targetId,
    before,
    after,
}: WriteAuditLogParams) {
    try {
        await AuditLogModel.create({
            actorId: auth.userId,
            actorRole: auth.role,
            action,
            targetType,
            targetId,
            before,
            after,
            ip: getClientIp(request),
            userAgent: request.headers.get("user-agent") ?? undefined,
        });
    } catch (error) {
        console.error("Failed to write audit log:", error);
    }
}
