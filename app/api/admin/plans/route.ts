import { NextRequest } from "next/server";
import { ADMIN_ROLES } from "@/constants/enums";
import { writeAuditLog } from "@/lib/audit";
import { requireAuth, requireRole } from "@/lib/auth/guards";
import { handleError } from "@/lib/errors";
import { ok } from "@/lib/response";
import { planInputSchema } from "@/lib/validators/admin";
import { parseBody } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import PlanModel from "@/server/models/Plan";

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
