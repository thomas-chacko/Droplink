import { NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/auth/session";
import { handleError } from "@/lib/errors";
import { verifyAccessToken } from "@/lib/jwt";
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
