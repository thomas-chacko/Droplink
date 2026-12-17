import { NextRequest } from "next/server";
import { ADMIN_ROLES } from "@/constants/enums";
import { writeAuditLog } from "@/lib/audit";
import { requireAuth, requireRole } from "@/lib/auth/guards";
import { handleError, notFound } from "@/lib/errors";
import { ok } from "@/lib/response";
import { objectIdSchema, parseBody } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import PlanModel from "@/server/models/Plan";
import { planInputSchema } from "@/lib/validators/admin";

type Params = Promise<{ id: string }>;

const updatePlanSchema = planInputSchema.omit({ key: true }).partial();

export async function GET(request: NextRequest, { params }: { params: Params }) {
    try {
        const auth = await requireAuth(request);
        requireRole(auth, ADMIN_ROLES);
        const id = objectIdSchema.parse((await params).id);
        await connectDB();

        const plan = await PlanModel.findById(id);
        if (!plan) throw notFound("Plan not found", "NOT_FOUND");
        return ok(plan, "Plan fetched successfully");
    } catch (error) {
        return handleError(error);
    }
}

export async function PUT(request: NextRequest, { params }: { params: Params }) {
    try {
        const auth = await requireAuth(request);
        requireRole(auth, ADMIN_ROLES);
        const id = objectIdSchema.parse((await params).id);
        const data = await parseBody(request, updatePlanSchema);
        await connectDB();

        const existing = await PlanModel.findById(id).lean();
        if (!existing) throw notFound("Plan not found", "NOT_FOUND");

        const updated = await PlanModel.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true });

        await writeAuditLog({
            auth,
            request,
            action: "plan.update",
            targetType: "plan",
            targetId: id,
            before: existing,
            after: data,
        });

        return ok(updated, "Plan updated successfully");
    } catch (error) {
        return handleError(error);
    }
}

export async function DELETE(request: NextRequest, { params }: { params: Params }) {
    try {
        const auth = await requireAuth(request);
        requireRole(auth, ["superadmin"]);
        const id = objectIdSchema.parse((await params).id);
        await connectDB();

        const deleted = await PlanModel.findByIdAndDelete(id);
        if (!deleted) throw notFound("Plan not found", "NOT_FOUND");

        await writeAuditLog({
            auth,
            request,
            action: "plan.delete",
            targetType: "plan",
            targetId: id,
            before: { key: deleted.key, name: deleted.name },
        });

        return ok(null, "Plan deleted successfully");
    } catch (error) {
        return handleError(error);
    }
}
