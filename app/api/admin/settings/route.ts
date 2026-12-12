import { NextRequest } from "next/server";
import { z } from "zod";
import { ADMIN_ROLES } from "@/constants/enums";
import { writeAuditLog } from "@/lib/audit";
import { requireAuth, requireRole } from "@/lib/auth/guards";
import { handleError } from "@/lib/errors";
import { ok } from "@/lib/response";
import { parseBody } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import PlanModel from "@/server/models/Plan";
import SettingModel from "@/server/models/Setting";

const DEFAULT_SETTINGS = {
    maintenanceMode: false,
    signupsEnabled: true,
    defaultTrialDays: 14,
    reservedUsernames: [] as string[],
};

const updateSettingsSchema = z
    .object({
        maintenanceMode: z.boolean(),
        signupsEnabled: z.boolean(),
        defaultTrialDays: z.number().int().min(0).max(90),
        reservedUsernames: z.array(z.string().trim().toLowerCase().min(1)).max(500),
    })
    .partial();

export async function GET(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        requireRole(auth, ADMIN_ROLES);
        await connectDB();

        const docs = await SettingModel.find().lean() as unknown as Array<{ key: string; value: unknown }>;
        const settings: Record<string, unknown> = { ...DEFAULT_SETTINGS };
        for (const doc of docs) {
            settings[doc.key] = doc.value;
        }

        return ok(settings, "Platform settings fetched successfully");
    } catch (error) {
        return handleError(error);
    }
}

export async function PUT(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        requireRole(auth, ADMIN_ROLES);
        const data = await parseBody(request, updateSettingsSchema);
        await connectDB();

        const entries = Object.entries(data);
        await Promise.all([
            ...entries.map(([key, value]) =>
                SettingModel.updateOne(
                    { key },
                    { $set: { value, updatedBy: auth.userId } },
                    { upsert: true }
                )
            ),
            ...(typeof data.defaultTrialDays === "number"
                ? [
                      PlanModel.updateMany(
                          { key: { $in: ["pro", "business"] } },
                          { $set: { trialDays: data.defaultTrialDays } }
                      ),
                  ]
                : []),
        ]);

        await writeAuditLog({
            auth,
            request,
            action: "settings.update",
            targetType: "setting",
            after: data,
        });

        const docs = await SettingModel.find().lean() as unknown as Array<{ key: string; value: unknown }>;
        const settings: Record<string, unknown> = { ...DEFAULT_SETTINGS };
        for (const doc of docs) {
            settings[doc.key] = doc.value;
        }

        return ok(settings, "Platform settings updated successfully");
    } catch (error) {
        return handleError(error);
    }
}
