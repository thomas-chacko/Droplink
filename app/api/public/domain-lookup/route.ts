import { NextRequest } from "next/server";
import { isBlocked } from "@/lib/auth/guards";
import { handleError } from "@/lib/errors";
import { ok } from "@/lib/response";
import connectDB from "@/server/db/connection";
import DomainModel from "@/server/models/Domain";
import UserModel from "@/server/models/User";

export async function GET(request: NextRequest) {
    try {
        const rawHost = request.nextUrl.searchParams.get("host")?.split(":")[0]?.trim().toLowerCase();
        if (!rawHost) {
            return ok({ username: null }, "No host provided");
        }

        await connectDB();
        const domain = await DomainModel.findOne({ hostname: rawHost, status: "verified" })
            .select("userId")
            .lean() as { userId?: unknown } | null;

        if (!domain?.userId) {
            return ok({ username: null }, "Domain not found");
        }

        const user = await UserModel.findById(domain.userId)
            .select("username status emailVerified deletedAt settings.isPublic")
            .lean() as {
                username?: string;
                status?: "active" | "suspended" | "banned" | "pending";
                emailVerified?: boolean;
                deletedAt?: Date;
                settings?: { isPublic?: boolean };
            } | null;

        if (
            !user?.username ||
            user.deletedAt ||
            !user.emailVerified ||
            !user.settings?.isPublic ||
            (user.status && isBlocked(user.status))
        ) {
            return ok({ username: null }, "Profile unavailable");
        }

        return ok({ username: user.username }, "Domain resolved");
    } catch (error) {
        return handleError(error);
    }
}
