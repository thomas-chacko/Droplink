import { NextRequest } from "next/server";
import { ADMIN_ROLES } from "@/constants/enums";
import { writeAuditLog } from "@/lib/audit";
import { requireAuth, requireRole } from "@/lib/auth/guards";
import { handleError, notFound } from "@/lib/errors";
import { ok } from "@/lib/response";
import { objectIdSchema, parseBody } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import ThemeModel from "@/server/models/Theme";
import { adminThemeSchema } from "@/lib/validators/admin";

type Params = Promise<{ id: string }>;

const updateThemeSchema = adminThemeSchema.partial();

export async function PUT(request: NextRequest, { params }: { params: Params }) {
    try {
        const auth = await requireAuth(request);
        requireRole(auth, ADMIN_ROLES);
        const id = objectIdSchema.parse((await params).id);
        const data = await parseBody(request, updateThemeSchema);
        await connectDB();

        const existing = await ThemeModel.findById(id).lean();
        if (!existing) throw notFound("Theme not found", "NOT_FOUND");

        const updated = await ThemeModel.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true });

        await writeAuditLog({
            auth,
            request,
            action: "theme.update",
            targetType: "theme",
            targetId: id,
            before: existing,
            after: data,
        });

        return ok(updated, "Theme updated successfully");
    } catch (error) {
        return handleError(error);
    }
}

export async function DELETE(request: NextRequest, { params }: { params: Params }) {
    try {
        const auth = await requireAuth(request);
        requireRole(auth, ADMIN_ROLES);
        const id = objectIdSchema.parse((await params).id);
        await connectDB();

        const deleted = await ThemeModel.findByIdAndDelete(id);
        if (!deleted) throw notFound("Theme not found", "NOT_FOUND");

        await writeAuditLog({
            auth,
            request,
            action: "theme.delete",
            targetType: "theme",
            targetId: id,
            before: { name: deleted.name, slug: deleted.slug },
        });

        return ok(null, "Theme deleted successfully");
    } catch (error) {
        return handleError(error);
    }
}
