import { NextRequest } from "next/server";
import { writeAuditLog } from "@/lib/audit";
import { isBlocked, requireAuth, requireRole } from "@/lib/auth/guards";
import { setAuthCookies } from "@/lib/auth/session";
import { issueSessionTokens } from "@/lib/auth/tokens";
import { forbidden, handleError, notFound } from "@/lib/errors";
import { ok } from "@/lib/response";
import { toAuthUser } from "@/lib/users/serialize";
import { objectIdSchema } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import UserModel from "@/server/models/User";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const auth = await requireAuth(request);
        requireRole(auth, ["superadmin"]);
        const id = objectIdSchema.parse((await params).id);

        await connectDB();
        const target = await UserModel.findById(id);
        if (!target || target.deletedAt) {
            throw notFound("User not found", "NOT_FOUND");
        }
        if (isBlocked(target.status)) {
            throw forbidden("Cannot impersonate a blocked user", "ACCOUNT_BLOCKED");
        }

        const { accessToken, refreshToken } = await issueSessionTokens(target, request);

        await writeAuditLog({
            auth,
            request,
            action: "user.impersonate",
            targetType: "user",
            targetId: id,
            after: { username: target.username },
        });

        const response = ok({ user: toAuthUser(target) }, `Now impersonating @${target.username}`);
        return setAuthCookies(response, accessToken, refreshToken);
    } catch (error) {
        return handleError(error);
    }
}
