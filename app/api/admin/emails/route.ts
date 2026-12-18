import { NextRequest } from "next/server";
import { ADMIN_ROLES } from "@/constants/enums";
import { getAllAudienceCounts } from "@/lib/admin-emails-server";
import { requireAuth, requireRole } from "@/lib/auth/guards";
import { handleError } from "@/lib/errors";
import { ok } from "@/lib/response";
import connectDB from "@/server/db/connection";
import AuditLogModel from "@/server/models/AuditLog";

export async function GET(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        requireRole(auth, ADMIN_ROLES);
        await connectDB();

        const [counts, history] = await Promise.all([
            getAllAudienceCounts(),
            AuditLogModel.find({ action: "admin.email_sent" })
                .sort({ createdAt: -1 })
                .limit(20)
                .lean(),
        ]);

        return ok({ counts, history }, "Email studio data fetched");
    } catch (error) {
        return handleError(error);
    }
}
