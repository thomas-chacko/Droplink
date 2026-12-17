import { NextRequest } from "next/server";
import { z } from "zod";
import { ADMIN_ROLES } from "@/constants/enums";
import { writeAuditLog } from "@/lib/audit";
import { requireAuth, requireRole } from "@/lib/auth/guards";
import { handleError } from "@/lib/errors";
import { getFeatureGates } from "@/lib/feature-gates";
import { ok } from "@/lib/response";
import { parseBody } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import PlanModel from "@/server/models/Plan";
import SettingModel from "@/server/models/Setting";
import type { PlanLimits } from "@/types/plan";

const tierSchema = z.enum(["free", "pro"]);

const updateFeaturesSchema = z.object({
  featureGates: z.object({
    backgroundEffects: z.object({
      sakura: tierSchema,
      snow: tierSchema,
      fireflies: tierSchema,
      stars: tierSchema,
      bokeh: tierSchema,
    }),
    buttonStyles: z.object({
      rounded: tierSchema,
      soft: tierSchema,
      square: tierSchema,
      outline: tierSchema,
      glass: tierSchema,
      shadow: tierSchema,
      glow: tierSchema,
    }),
    features: z.object({
      customBackgroundImage: tierSchema,
      customGradients: tierSchema,
      weeklyDigest: tierSchema,
      csvExport: tierSchema,
    }),
  }),
  planGates: z
    .object({
      linkScheduling: tierSchema,
      removeBranding: tierSchema,
      premiumThemes: tierSchema,
    })
    .optional(),
});

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAuth(request);
    requireRole(auth, ADMIN_ROLES);

    await connectDB();
    const [featureGates, freePlan] = await Promise.all([
      getFeatureGates(),
      PlanModel.findOne({ key: "free" }).select("limits").lean() as Promise<{
        limits?: Partial<PlanLimits>;
      } | null>,
    ]);

    return ok({
      featureGates,
      planGates: {
        linkScheduling: freePlan?.limits?.canSchedule ? "free" : "pro",
        removeBranding: freePlan?.limits?.canRemoveBranding ? "free" : "pro",
        premiumThemes: freePlan?.limits?.premiumThemes ? "free" : "pro",
      },
    });
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(request: NextRequest) {
  try {
    const auth = await requireAuth(request);
    requireRole(auth, ADMIN_ROLES);

    const body = await parseBody(request, updateFeaturesSchema);
    await connectDB();

    await SettingModel.updateOne(
      { key: "featureGates" },
      { $set: { value: body.featureGates } },
      { upsert: true }
    );

    if (body.planGates) {
      await PlanModel.updateOne(
        { key: "free" },
        {
          $set: {
            "limits.canSchedule": body.planGates.linkScheduling === "free",
            "limits.canRemoveBranding": body.planGates.removeBranding === "free",
            "limits.premiumThemes": body.planGates.premiumThemes === "free",
          },
        }
      );
    }

    await writeAuditLog({
      auth,
      request,
      action: "admin.features_updated",
      targetType: "setting",
      targetId: "featureGates",
      after: body,
    });

    return ok(body, "Feature controls updated — live in user UI now");
  } catch (error) {
    return handleError(error);
  }
}
