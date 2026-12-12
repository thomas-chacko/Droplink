import { NextRequest } from "next/server";
import { ADMIN_ROLES } from "@/constants/enums";
import { writeAuditLog } from "@/lib/audit";
import { requireAuth, requireRole } from "@/lib/auth/guards";
import { forbidden, handleError, notFound } from "@/lib/errors";
import { ok } from "@/lib/response";
import { objectIdSchema } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import RefreshTokenModel from "@/server/models/RefreshToken";
import UserModel from "@/server/models/User";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const auth = await requireAuth(request);
        requireRole(auth, ADMIN_ROLES);
        const id = objectIdSchema.parse((await params).id);

        if (id === auth.userId) {
            throw forbidden("You cannot suspend your own account", "CANNOT_SUSPEND_SELF");
        }

        await connectDB();
        const user = await UserModel.findById(id).select("status deletedAt");
        if (!user || user.deletedAt) {
            throw notFound("User not found", "NOT_FOUND");
        }

        const before = { status: user.status };
        await UserModel.updateOne({ _id: id }, { $set: { status: "suspended" } });
        await RefreshTokenModel.updateMany(
            { userId: id, revokedAt: { $exists: false } },
            { $set: { revokedAt: new Date() } }
        );

        await writeAuditLog({
            auth,
            request,
            action: "user.suspend",
            targetType: "user",
            targetId: id,
            before,
            after: { status: "suspended" },
        });

        return ok({ status: "suspended" }, "User suspended");
    } catch (error) {
        return handleError(error);
    }
}
