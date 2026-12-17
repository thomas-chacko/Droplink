import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { getLimits } from "@/lib/entitlements";
import { conflict, forbidden, handleError, notFound } from "@/lib/errors";
import { ok } from "@/lib/response";
import { toAuthUser } from "@/lib/users/serialize";
import connectDB from "@/server/db/connection";
import LinkModel from "@/server/models/Link";
import PlanModel from "@/server/models/Plan";
import SettingModel from "@/server/models/Setting";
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

        if (!user.emailVerified) {
            throw forbidden("Please verify your email before starting a free trial", "EMAIL_NOT_VERIFIED");
        }

        if (user.trialEndsAt) {
            throw conflict("You have already used your free trial", "TRIAL_ALREADY_USED");
        }

        if (user.plan !== "free") {
            throw conflict("You already have an active paid plan", "ALREADY_ON_PAID_PLAN");
        }

        const [proPlan, trialSetting] = await Promise.all([
            PlanModel.findOne({ key: "pro" }).select("trialDays").lean() as Promise<{ trialDays?: number } | null>,
            SettingModel.findOne({ key: "defaultTrialDays" }).select("value").lean() as Promise<{ value?: number } | null>,
        ]);
        const trialDays =
            typeof proPlan?.trialDays === "number"
                ? proPlan.trialDays
                : typeof trialSetting?.value === "number"
                    ? trialSetting.value
                    : 14;
        if (trialDays <= 0) {
            throw conflict("Free trial is currently unavailable", "TRIAL_UNAVAILABLE");
        }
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

        const targetUser = updatedUser ?? user;
        const [limits, linkCount] = await Promise.all([
            getLimits(targetUser),
            LinkModel.countDocuments({ userId: targetUser._id, isArchived: { $ne: true } }),
        ]);

        return ok(
            {
                user: {
                    ...toAuthUser(targetUser),
                    plan: "pro" as const,
                    isPremium: true,
                    trialEndsAt,
                    planExpiresAt: trialEndsAt,
                    limits,
                    usage: { links: linkCount },
                },
                trialEndsAt,
            },
            `${trialDays}-day Pro trial started`
        );
    } catch (error) {
        return handleError(error);
    }
}
