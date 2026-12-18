import { NextRequest } from "next/server";
import { z } from "zod";
import { ADMIN_ROLES } from "@/constants/enums";
import { requireAuth, requireRole } from "@/lib/auth/guards";
import { handleError, notFound } from "@/lib/errors";
import { getClientIp } from "@/lib/rate-limit";
import { ok } from "@/lib/response";
import { objectIdSchema, parseBody } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import AuditLogModel from "@/server/models/AuditLog";
import UserModel from "@/server/models/User";

const verifyBadgeSchema = z.object({
    verified: z.boolean(),
    reason: z.string().trim().max(300).optional(),
});

export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const auth = await requireAuth(request);
        requireRole(auth, ADMIN_ROLES);

        const targetUserId = objectIdSchema.parse((await params).id);
        const { verified, reason } = await parseBody(request, verifyBadgeSchema);
        await connectDB();

        const targetUser = await UserModel.findById(targetUserId).select("verifiedBadge deletedAt");
        if (!targetUser || targetUser.deletedAt) {
            throw notFound("User not found", "NOT_FOUND");
        }

        const updatedUser = await UserModel.findByIdAndUpdate(
            targetUserId,
            { $set: { verifiedBadge: verified } },
            { new: true }
        ).select("-password");

        await AuditLogModel.create({
            actorId: auth.userId,
            actorRole: auth.role,
            action: verified ? "user.verify_badge" : "user.revoke_badge",
            targetType: "User",
            targetId: targetUserId,
            before: { verifiedBadge: Boolean(targetUser.verifiedBadge) },
            after: { verifiedBadge: verified },
            reason,
            ip: getClientIp(request),
        });

        return ok(
            updatedUser,
            verified ? "Verified badge granted" : "Verified badge removed"
        );
    } catch (error) {
        return handleError(error);
    }
}
