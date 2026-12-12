import { NextRequest } from "next/server";
import { z } from "zod";
import { USER_ROLES } from "@/constants/enums";
import { writeAuditLog } from "@/lib/audit";
import { requireAuth, requireRole } from "@/lib/auth/guards";
import { forbidden, handleError, notFound } from "@/lib/errors";
import { ok } from "@/lib/response";
import { objectIdSchema, parseBody } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import UserModel from "@/server/models/User";

const roleSchema = z.object({
    role: z.enum(USER_ROLES),
});

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const auth = await requireAuth(request);
        requireRole(auth, ["superadmin"]);
        const id = objectIdSchema.parse((await params).id);
        const { role } = await parseBody(request, roleSchema);

        if (id === auth.userId && role !== "superadmin") {
            throw forbidden("You cannot demote yourself", "CANNOT_DEMOTE_SELF");
        }

        await connectDB();
        const user = await UserModel.findById(id).select("role deletedAt");
        if (!user || user.deletedAt) {
            throw notFound("User not found", "NOT_FOUND");
        }

        const before = { role: user.role };
        await UserModel.updateOne({ _id: id }, { $set: { role } });

        await writeAuditLog({
            auth,
            request,
            action: "user.role",
            targetType: "user",
            targetId: id,
            before,
            after: { role },
        });

        return ok({ role }, "User role updated");
    } catch (error) {
        return handleError(error);
    }
}
