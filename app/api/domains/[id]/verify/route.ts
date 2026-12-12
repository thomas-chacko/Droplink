import dns from "dns/promises";
import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { badRequest, handleError, notFound } from "@/lib/errors";
import { ok } from "@/lib/response";
import { objectIdSchema } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import DomainModel from "@/server/models/Domain";
import UserModel from "@/server/models/User";

async function lookupTxtRecords(name: string): Promise<string[]> {
    try {
        const records = await dns.resolveTxt(name);
        return records.map((chunks) => chunks.join(""));
    } catch {
        return [];
    }
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const auth = await requireAuth(request);
        const id = objectIdSchema.parse((await params).id);
        await connectDB();

        const domain = await DomainModel.findOne({ _id: id, userId: auth.userId });
        if (!domain) {
            throw notFound("Domain not found", "NOT_FOUND");
        }

        const [subRecords, rootRecords] = await Promise.all([
            lookupTxtRecords(`_droplink.${domain.hostname}`),
            lookupTxtRecords(domain.hostname),
        ]);

        const allRecords = [...subRecords, ...rootRecords];
        const found = allRecords.some((val) => val.includes(domain.verificationToken));

        const now = new Date();
        if (!found) {
            await DomainModel.updateOne(
                { _id: domain._id },
                {
                    $set: {
                        status: "failed",
                        lastCheckedAt: now,
                        error: "Verification TXT record not found yet",
                    },
                }
            );
            throw badRequest(
                `TXT record not found at _droplink.${domain.hostname}. DNS propagation can take a few minutes.`,
                "DNS_VERIFICATION_FAILED"
            );
        }

        const updated = await DomainModel.findByIdAndUpdate(
            domain._id,
            {
                $set: {
                    status: "verified",
                    verifiedAt: now,
                    lastCheckedAt: now,
                },
                $unset: { error: 1 },
            },
            { new: true }
        );

        await UserModel.updateOne(
            { _id: auth.userId },
            {
                $set: {
                    "settings.customDomain": domain.hostname,
                    "settings.customDomainVerified": true,
                },
            }
        );

        return ok(updated, "Domain verified successfully");
    } catch (error) {
        return handleError(error);
    }
}
