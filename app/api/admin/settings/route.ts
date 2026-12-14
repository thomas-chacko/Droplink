import { NextRequest } from "next/server";
import { z } from "zod";
import { ADMIN_ROLES } from "@/constants/enums";
import { writeAuditLog } from "@/lib/audit";
import { requireAuth, requireRole } from "@/lib/auth/guards";
import { handleError } from "@/lib/errors";
import { getPlatformSettings } from "@/lib/platform-settings";
import { ok } from "@/lib/response";
import { parseBody } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import PlanModel from "@/server/models/Plan";
import SettingModel from "@/server/models/Setting";

const updateSettingsSchema = z
  .object({
    maintenanceMode: z.boolean(),
    maintenanceMessage: z.string().trim().max(300),
    signupsEnabled: z.boolean(),
    googleLoginEnabled: z.boolean(),
    defaultTrialDays: z.number().int().min(0).max(90),
    reservedUsernames: z.array(z.string().trim().toLowerCase().min(1)).max(500),
    supportEmail: z.union([z.string().trim().email("Invalid support email"), z.literal("")]),
  })
  .partial();

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAuth(request);
    requireRole(auth, ADMIN_ROLES);
    const settings = await getPlatformSettings();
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
              { key: "pro" },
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

    const settings = await getPlatformSettings();
    return ok(settings, "Platform settings updated successfully");
  } catch (error) {
    return handleError(error);
  }
}
