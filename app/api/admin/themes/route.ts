import { NextRequest } from "next/server";
import { ADMIN_ROLES } from "@/constants/enums";
import { writeAuditLog } from "@/lib/audit";
import { requireAuth, requireRole } from "@/lib/auth/guards";
import { handleError } from "@/lib/errors";
import { ok } from "@/lib/response";
import { adminThemeSchema } from "@/lib/validators/admin";
import { parseBody } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import ThemeModel from "@/server/models/Theme";

export async function GET(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        requireRole(auth, ADMIN_ROLES);
        await connectDB();

        const themes = await ThemeModel.find().sort({ sortOrder: 1, createdAt: 1 });
        return ok(themes, "Themes fetched successfully");
    } catch (error) {
        return handleError(error);
    }
}

export async function POST(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        requireRole(auth, ADMIN_ROLES);
        const data = await parseBody(request, adminThemeSchema);
        await connectDB();

        const created = await ThemeModel.create(data);

        await writeAuditLog({
            auth,
            request,
            action: "theme.create",
            targetType: "theme",
            targetId: String(created._id),
            after: data,
        });

        return ok(created, "Theme created successfully", { status: 201 });
    } catch (error) {
        return handleError(error);
    }
}
