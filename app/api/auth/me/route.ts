import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { clearSessionCookie } from "@/lib/auth/session";
import { handleError, unauthorized } from "@/lib/errors";
import { toAuthUser } from "@/lib/users/serialize";
import UserModel from "@/server/models/User";

export async function GET(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        const user = await UserModel.findById(auth.userId);
        if (!user) {
            throw unauthorized("Unauthorized", "UNAUTHORIZED");
        }

        return NextResponse.json({
            success: true,
            message: "Session is valid",
            user: toAuthUser(user),
        });
    } catch (error) {
        const response = handleError(error);
        // Drop a stale cookie (deleted or blocked user, bad token) so proxy.ts does not keep redirecting on it.
        return response.status === 401 || response.status === 403 ? clearSessionCookie(response) : response;
    }
}
