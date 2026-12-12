import { NextRequest } from "next/server";
import { z } from "zod";
import { ADMIN_ROLES, ANNOUNCEMENT_AUDIENCES, ANNOUNCEMENT_TYPES } from "@/constants/enums";
import { writeAuditLog } from "@/lib/audit";
import { requireAuth, requireRole } from "@/lib/auth/guards";
import { handleError } from "@/lib/errors";
import { ok } from "@/lib/response";
import { parseBody } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import AnnouncementModel from "@/server/models/Announcement";

const optionalDate = z.preprocess(
    (val) => (val === "" || val === undefined ? undefined : val),
    z.union([z.null(), z.coerce.date()]).optional()
);

export const announcementSchema = z.object({
    title: z.string().trim().min(1).max(120),
    body: z.string().trim().min(1).max(1000),
    type: z.enum(ANNOUNCEMENT_TYPES).default("info"),
    audience: z.enum(ANNOUNCEMENT_AUDIENCES).default("all"),
    isActive: z.boolean().default(true),
    startsAt: optionalDate,
    endsAt: optionalDate,
});

export async function GET(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        requireRole(auth, ADMIN_ROLES);
        await connectDB();

        const items = await AnnouncementModel.find().sort({ createdAt: -1 });
        return ok(items, "Announcements fetched successfully");
    } catch (error) {
        return handleError(error);
    }
}

export async function POST(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        requireRole(auth, ADMIN_ROLES);
        const data = await parseBody(request, announcementSchema);
        await connectDB();

        const created = await AnnouncementModel.create({
            ...data,
            createdBy: auth.userId,
        });

        await writeAuditLog({
            auth,
            request,
            action: "announcement.create",
            targetType: "announcement",
            targetId: String(created._id),
            after: data,
        });

        return ok(created, "Announcement created", { status: 201 });
    } catch (error) {
        return handleError(error);
    }
}
