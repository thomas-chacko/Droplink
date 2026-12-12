import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { conflict, handleError, notFound } from "@/lib/errors";
import { ok } from "@/lib/response";
import { toAuthUser } from "@/lib/users/serialize";
import connectDB from "@/server/db/connection";
import PlanModel from "@/server/models/Plan";
import UserModel from "@/server/models/User";

const DAY_MS = 24 * 60 * 60 * 1000;

export async function POST(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        await connectDB();

        const user = await UserModel.findById(auth.userId);
        if (!user || user.deletedAt) {
            throw notFound("User not found", "NOT_FOUND");
        }

        if (user.trialEndsAt) {
            throw conflict("You have already used your free trial", "TRIAL_ALREADY_USED");
        }

        if (user.plan !== "free") {
            throw conflict("You already have an active paid plan", "ALREADY_ON_PAID_PLAN");
        }

        const proPlan = await PlanModel.findOne({ key: "pro" }).select("trialDays").lean() as {
            trialDays?: number;
        } | null;
        const trialDays = proPlan?.trialDays && proPlan.trialDays > 0 ? proPlan.trialDays : 14;
        const trialEndsAt = new Date(Date.now() + trialDays * DAY_MS);

        const updatedUser = await UserModel.findByIdAndUpdate(
            user._id,
            {
                $set: {
                    plan: "pro",
                    trialEndsAt,
                    planExpiresAt: trialEndsAt,
                },
            },
            { new: true }
        );

        return ok(
            {
                user: toAuthUser(updatedUser ?? user),
                trialEndsAt,
            },
            `${trialDays}-day Pro trial started`
        );
    } catch (error) {
        return handleError(error);
    }
}
