import { NextRequest } from "next/server";
import { recordCronRun } from "@/lib/cron-status";
import { enforceDowngradeLimits } from "@/lib/entitlements";
import { env } from "@/lib/env";
import { handleError, unauthorized } from "@/lib/errors";
import { ok } from "@/lib/response";
import connectDB from "@/server/db/connection";
import UserModel from "@/server/models/User";

export async function GET(request: NextRequest) {
    try {
        const authHeader = request.headers.get("authorization");
        if (!env.CRON_SECRET || authHeader !== `Bearer ${env.CRON_SECRET}`) {
            throw unauthorized("Unauthorized cron request", "UNAUTHORIZED");
        }

        await connectDB();
        const now = new Date();

        const expiredUsers = await UserModel.find({
            plan: { $ne: "free" },
            deletedAt: { $exists: false },
            planExpiresAt: { $lte: now },
            $or: [{ trialEndsAt: { $exists: false } }, { trialEndsAt: null }, { trialEndsAt: { $lte: now } }],
        }).select("_id");

        for (const user of expiredUsers) {
            await UserModel.updateOne(
                { _id: user._id },
                { $set: { plan: "free" }, $unset: { planExpiresAt: 1 } }
            );
            await enforceDowngradeLimits(String(user._id));
        }

        await recordCronRun("trials", { downgradedCount: expiredUsers.length });

        return ok({ downgradedCount: expiredUsers.length }, "Trial expiry cron completed");
    } catch (error) {
        return handleError(error);
    }
}
