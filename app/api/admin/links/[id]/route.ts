import { NextRequest } from "next/server";
import { z } from "zod";
import { ADMIN_ROLES } from "@/constants/enums";
import { writeAuditLog } from "@/lib/audit";
import { requireAuth, requireRole } from "@/lib/auth/guards";
import { handleError, notFound } from "@/lib/errors";
import { ok } from "@/lib/response";
import { objectIdSchema, parseBody } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import LinkModel from "@/server/models/Link";

type Params = Promise<{ id: string }>;

const moderateLinkSchema = z
    .object({
        isActive: z.boolean(),
        isFlagged: z.boolean(),
        isArchived: z.boolean(),
    })
    .partial();

export async function PUT(request: NextRequest, { params }: { params: Params }) {
    try {
        const auth = await requireAuth(request);
        requireRole(auth, ADMIN_ROLES);
        const id = objectIdSchema.parse((await params).id);
        const data = await parseBody(request, moderateLinkSchema);
        await connectDB();

        const existing = await LinkModel.findById(id).select("isActive isFlagged isArchived");
        if (!existing) {
            throw notFound("Link not found", "NOT_FOUND");
        }

        const before = {
            isActive: existing.isActive,
            isFlagged: existing.isFlagged,
            isArchived: existing.isArchived,
        };

        const updated = await LinkModel.findByIdAndUpdate(id, { $set: data }, { new: true });

        await writeAuditLog({
            auth,
            request,
            action: "link.moderate",
            targetType: "link",
            targetId: id,
            before,
            after: data,
        });

        return ok(updated, "Link updated successfully");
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

        const deleted = await LinkModel.findByIdAndDelete(id);
        if (!deleted) {
            throw notFound("Link not found", "NOT_FOUND");
        }

        await writeAuditLog({
            auth,
            request,
            action: "link.delete",
            targetType: "link",
            targetId: id,
            before: { title: deleted.title, url: deleted.url, userId: String(deleted.userId) },
        });

        return ok(null, "Link deleted successfully");
    } catch (error) {
        return handleError(error);
    }
}
