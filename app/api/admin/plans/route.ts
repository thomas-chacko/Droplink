import { NextRequest } from "next/server";
import { z } from "zod";
import { ADMIN_ROLES, PLAN_KEYS } from "@/constants/enums";
import { writeAuditLog } from "@/lib/audit";
import { requireAuth, requireRole } from "@/lib/auth/guards";
import { handleError } from "@/lib/errors";
import { ok } from "@/lib/response";
import { parseBody } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import PlanModel from "@/server/models/Plan";

const priceSchema = z.object({
    currency: z.string().trim().toUpperCase().length(3),
    monthly: z.number().int().min(0),
    yearly: z.number().int().min(0),
    regions: z.array(z.string().trim().min(1)).default([]),
});

const limitsSchema = z.object({
    maxLinks: z.number().int().min(-1),
    maxCustomDomains: z.number().int().min(0),
    maxTeamSeats: z.number().int().min(1),
    analyticsRetentionDays: z.number().int().min(1),
    canSchedule: z.boolean(),
    canRemoveBranding: z.boolean(),
    premiumThemes: z.boolean(),
    apiAccess: z.boolean(),
});

export const planInputSchema = z.object({
    key: z.enum(PLAN_KEYS),
    name: z.string().trim().min(1).max(60),
    description: z.string().trim().max(300).optional(),
    features: z.array(z.string().trim().min(1)).default([]),
    limits: limitsSchema,
    prices: z.array(priceSchema).default([]),
    trialDays: z.number().int().min(0).max(365).default(0),
    isActive: z.boolean().default(true),
    sortOrder: z.number().int().min(0).default(0),
});

export async function GET(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        requireRole(auth, ADMIN_ROLES);
        await connectDB();

        const plans = await PlanModel.find().sort({ sortOrder: 1 });
        return ok(plans, "Plans fetched successfully");
    } catch (error) {
        return handleError(error);
    }
}

export async function POST(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        requireRole(auth, ["superadmin"]);
        const data = await parseBody(request, planInputSchema);
        await connectDB();

        const created = await PlanModel.create(data);

        await writeAuditLog({
            auth,
            request,
            action: "plan.create",
            targetType: "plan",
            targetId: String(created._id),
            after: data,
        });

        return ok(created, "Plan created successfully", { status: 201 });
    } catch (error) {
        return handleError(error);
    }
}
