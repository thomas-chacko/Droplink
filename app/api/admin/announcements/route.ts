import { NextRequest } from "next/server";
import { ADMIN_ROLES } from "@/constants/enums";
import { writeAuditLog } from "@/lib/audit";
import { requireAuth, requireRole } from "@/lib/auth/guards";
import { handleError } from "@/lib/errors";
import { ok } from "@/lib/response";
import { announcementSchema } from "@/lib/validators/admin";
import { parseBody } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import AnnouncementModel from "@/server/models/Announcement";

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
