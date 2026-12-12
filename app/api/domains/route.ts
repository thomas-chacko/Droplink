import crypto from "crypto";
import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth/guards";
import { getLimits } from "@/lib/entitlements";
import { env } from "@/lib/env";
import { AppError, badRequest, conflict, handleError, unauthorized } from "@/lib/errors";
import { ok } from "@/lib/response";
import { parseBody } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import DomainModel from "@/server/models/Domain";
import UserModel from "@/server/models/User";

const HOSTNAME_REGEX = /^(?!-)[a-z0-9-]+(\.[a-z0-9-]+)+$/;

const addDomainSchema = z.object({
    hostname: z
        .string()
        .trim()
        .toLowerCase()
        .max(253)
        .regex(HOSTNAME_REGEX, "Please enter a valid domain name (e.g. links.yourdomain.com)"),
});

export async function GET(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        await connectDB();

        const domains = await DomainModel.find({ userId: auth.userId }).sort({ createdAt: -1 });
        return ok(domains, "Domains fetched successfully");
    } catch (error) {
        return handleError(error);
    }
}

export async function POST(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        const { hostname } = await parseBody(request, addDomainSchema);
        await connectDB();

        const user = await UserModel.findById(auth.userId).select("plan planExpiresAt trialEndsAt limitOverrides");
        if (!user) throw unauthorized("Unauthorized", "UNAUTHORIZED");

        const limits = await getLimits(user);
        if (limits.maxCustomDomains <= 0) {
            throw new AppError("Custom domains require a Pro or Business plan", 403, "PLAN_LIMIT_DOMAINS");
        }

        const currentCount = await DomainModel.countDocuments({ userId: auth.userId });
        if (currentCount >= limits.maxCustomDomains) {
            throw new AppError(
                `Custom domain limit reached (${currentCount} of ${limits.maxCustomDomains})`,
                403,
                "PLAN_LIMIT_DOMAINS"
            );
        }

        const appHost = new URL(env.NEXT_PUBLIC_APP_URL).hostname.toLowerCase();
        if (hostname === appHost || hostname === "localhost" || hostname.endsWith(".localhost")) {
            throw badRequest("This hostname cannot be used as a custom domain", "INVALID_DOMAIN");
        }

        const existing = await DomainModel.exists({ hostname });
        if (existing) {
            throw conflict("This domain is already registered", "DOMAIN_TAKEN");
        }

        const verificationToken = `droplink-verify-${crypto.randomBytes(12).toString("hex")}`;
        const domain = await DomainModel.create({
            userId: auth.userId,
            hostname,
            status: "pending",
            verificationToken,
        });

        return ok(domain, "Domain added. Add the TXT record to verify ownership.", { status: 201 });
    } catch (error) {
        return handleError(error);
    }
}
