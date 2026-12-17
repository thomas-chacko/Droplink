import { NextRequest } from "next/server";
import { ADMIN_ROLES } from "@/constants/enums";
import { writeAuditLog } from "@/lib/audit";
import { requireAuth, requireRole } from "@/lib/auth/guards";
import { handleError, notFound } from "@/lib/errors";
import { ok } from "@/lib/response";
import { objectIdSchema, parseBody } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import AnnouncementModel from "@/server/models/Announcement";
import { announcementSchema } from "@/lib/validators/admin";

type Params = Promise<{ id: string }>;

const updateAnnouncementSchema = announcementSchema.partial();

export async function PUT(request: NextRequest, { params }: { params: Params }) {
    try {
        const auth = await requireAuth(request);
        requireRole(auth, ADMIN_ROLES);
        const id = objectIdSchema.parse((await params).id);
        const data = await parseBody(request, updateAnnouncementSchema);
        await connectDB();

        const existing = await AnnouncementModel.findById(id).lean();
        if (!existing) throw notFound("Announcement not found", "NOT_FOUND");

        const updated = await AnnouncementModel.findByIdAndUpdate(id, { $set: data }, { new: true });

        await writeAuditLog({
            auth,
            request,
            action: "announcement.update",
            targetType: "announcement",
            targetId: id,
            before: existing,
            after: data,
        });

        return ok(updated, "Announcement updated");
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

        const deleted = await AnnouncementModel.findByIdAndDelete(id);
        if (!deleted) throw notFound("Announcement not found", "NOT_FOUND");

        await writeAuditLog({
            auth,
            request,
            action: "announcement.delete",
            targetType: "announcement",
            targetId: id,
            before: { title: deleted.title },
        });

        return ok(null, "Announcement deleted");
    } catch (error) {
        return handleError(error);
    }
}
