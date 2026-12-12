import { NextRequest } from "next/server";
import { z } from "zod";
import { ADMIN_ROLES } from "@/constants/enums";
import { writeAuditLog } from "@/lib/audit";
import { requireAuth, requireRole } from "@/lib/auth/guards";
import { forbidden, handleError, notFound } from "@/lib/errors";
import { ok } from "@/lib/response";
import { parseBody } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import UserModel from "@/server/models/User";

const manageAdminSchema = z.object({
    email: z.string().trim().toLowerCase().email(),
    role: z.enum(["user", "admin", "superadmin"]),
});

export async function GET(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        requireRole(auth, ["superadmin"]);
        await connectDB();

        const admins = await UserModel.find({
            role: { $in: ADMIN_ROLES },
            deletedAt: { $exists: false },
        })
            .sort({ role: -1, createdAt: 1 })
            .select("username email name role status lastLoginAt createdAt");

        return ok(admins, "Admins fetched successfully");
    } catch (error) {
        return handleError(error);
    }
}

export async function POST(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        requireRole(auth, ["superadmin"]);
        const { email, role } = await parseBody(request, manageAdminSchema);
        await connectDB();

        const user = await UserModel.findOne({ email, deletedAt: { $exists: false } }).select(
            "username email role"
        );
        if (!user) {
            throw notFound("User with that email not found", "NOT_FOUND");
        }

        if (String(user._id) === auth.userId && role !== "superadmin") {
            throw forbidden("You cannot demote yourself", "CANNOT_DEMOTE_SELF");
        }

        const before = { role: user.role };
        await UserModel.updateOne({ _id: user._id }, { $set: { role } });

        await writeAuditLog({
            auth,
            request,
            action: "admin.role_change",
            targetType: "user",
            targetId: String(user._id),
            before,
            after: { role },
        });

        return ok({ id: String(user._id), email: user.email, role }, `Updated ${user.email} role to ${role}`);
    } catch (error) {
        return handleError(error);
    }
}
