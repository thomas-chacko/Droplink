import { NextRequest } from "next/server";
import { z } from "zod";
import { ADMIN_ROLES, PLAN_KEYS } from "@/constants/enums";
import { requireAuth, requireRole } from "@/lib/auth/guards";
import { enforceDowngradeLimits } from "@/lib/entitlements";
import { handleError, notFound } from "@/lib/errors";
import { getClientIp } from "@/lib/rate-limit";
import { ok } from "@/lib/response";
import { toAuthUser } from "@/lib/users/serialize";
import { objectIdSchema, parseBody } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import AuditLogModel from "@/server/models/AuditLog";
import SubscriptionModel from "@/server/models/Subscription";
import UserModel from "@/server/models/User";

const grantPlanSchema = z.object({
    plan: z.enum(PLAN_KEYS),
    durationDays: z.number().int().min(1).max(3650).optional(),
    reason: z.string().trim().max(300).optional(),
});

const DAY_MS = 24 * 60 * 60 * 1000;

export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const auth = await requireAuth(request);
        requireRole(auth, ADMIN_ROLES);

        const targetUserId = objectIdSchema.parse((await params).id);
        const { plan, durationDays, reason } = await parseBody(request, grantPlanSchema);
        await connectDB();

        const targetUser = await UserModel.findById(targetUserId);
        if (!targetUser || targetUser.deletedAt) {
            throw notFound("User not found", "NOT_FOUND");
        }

        const before = {
            plan: targetUser.plan,
            planExpiresAt: targetUser.planExpiresAt ?? null,
        };

        const now = new Date();
        const planExpiresAt =
            plan !== "free" && durationDays ? new Date(now.getTime() + durationDays * DAY_MS) : undefined;

        const updateOp =
            plan === "free" || !planExpiresAt
                ? { $set: { plan }, $unset: { planExpiresAt: 1 } }
                : { $set: { plan, planExpiresAt } };

        const updatedUser = await UserModel.findByIdAndUpdate(targetUserId, updateOp, { new: true });

        if (plan === "free") {
            await enforceDowngradeLimits(targetUserId);
        } else {
            await SubscriptionModel.create({
                userId: targetUserId,
                planKey: plan,
                provider: "manual",
                status: "active",
                interval: "month",
                currentPeriodStart: now,
                currentPeriodEnd: planExpiresAt,
            });
        }

        await AuditLogModel.create({
            actorId: auth.userId,
            action: "user.grant_plan",
            targetType: "user",
            targetId: targetUserId,
            before,
            after: { plan, planExpiresAt: planExpiresAt ?? null, reason },
            ip: getClientIp(request),
            userAgent: request.headers.get("user-agent") ?? undefined,
        });

        return ok(
            {
                user: toAuthUser(updatedUser ?? targetUser),
                planExpiresAt: planExpiresAt ?? null,
            },
            `Plan updated to ${plan}`
        );
    } catch (error) {
        return handleError(error);
    }
}
