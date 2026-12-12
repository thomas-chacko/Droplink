import { NextRequest } from "next/server";
import { ADMIN_ROLES } from "@/constants/enums";
import { writeAuditLog } from "@/lib/audit";
import { requireAuth, requireRole } from "@/lib/auth/guards";
import { handleError, notFound } from "@/lib/errors";
import { ok } from "@/lib/response";
import { objectIdSchema } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import UserModel from "@/server/models/User";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const auth = await requireAuth(request);
        requireRole(auth, ADMIN_ROLES);
        const id = objectIdSchema.parse((await params).id);

        await connectDB();
        const user = await UserModel.findById(id).select("status deletedAt");
        if (!user || user.deletedAt) {
            throw notFound("User not found", "NOT_FOUND");
        }

        const before = { status: user.status };
        await UserModel.updateOne({ _id: id }, { $set: { status: "active" } });

        await writeAuditLog({
            auth,
            request,
            action: "user.unsuspend",
            targetType: "user",
            targetId: id,
            before,
            after: { status: "active" },
        });

        return ok({ status: "active" }, "User reactivated");
    } catch (error) {
        return handleError(error);
    }
}
