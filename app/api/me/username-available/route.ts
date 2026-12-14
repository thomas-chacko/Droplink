import { NextRequest } from "next/server";
import { RESERVED_USERNAMES } from "@/constants/reserved-usernames";
import { SESSION_COOKIE } from "@/lib/auth/session";
import { handleError } from "@/lib/errors";
import { verifyAccessToken } from "@/lib/jwt";
import { getPlatformSettings, isExtraReservedUsername } from "@/lib/platform-settings";
import { ok } from "@/lib/response";
import { usernameSchema } from "@/lib/validators/auth";
import connectDB from "@/server/db/connection";
import UserModel from "@/server/models/User";

export async function GET(request: NextRequest) {
    try {
        const raw = request.nextUrl.searchParams.get("u") ?? "";
        const parsed = usernameSchema.safeParse(raw);
        if (!parsed.success) {
            return ok(
                { available: false, reason: parsed.error.issues[0]?.message ?? "Invalid username" },
                "Username checked"
            );
        }

        await connectDB();

        const platform = await getPlatformSettings();
        if (
            RESERVED_USERNAMES.has(parsed.data) ||
            isExtraReservedUsername(parsed.data, platform.reservedUsernames)
        ) {
            return ok(
                { available: false, username: parsed.data, reason: "This username is reserved" },
                "Username checked"
            );
        }

        const token = request.cookies.get(SESSION_COOKIE)?.value;
        const session = token ? verifyAccessToken(token) : null;

        const existing = await UserModel.exists({
            username: parsed.data,
            ...(session?.userId ? { _id: { $ne: session.userId } } : {}),
        });

        return ok(
            {
                available: !existing,
                username: parsed.data,
                ...(existing ? { reason: "Username is already taken" } : {}),
            },
            "Username checked"
        );
    } catch (error) {
        return handleError(error);
    }
}
