import { NextResponse } from "next/server";
import { getFeatureGates } from "@/lib/feature-gates";
import { handleError } from "@/lib/errors";
import connectDB from "@/server/db/connection";
import PlanModel from "@/server/models/Plan";
import type { PlanLimits } from "@/types/plan";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectDB();
    const [featureGates, freePlan] = await Promise.all([
      getFeatureGates(),
      PlanModel.findOne({ key: "free" }).select("limits").lean() as Promise<{
        limits?: Partial<PlanLimits>;
      } | null>,
    ]);

    return NextResponse.json(
      {
        success: true,
        data: {
          featureGates,
          planGates: {
            linkScheduling: !(freePlan?.limits?.canSchedule ?? false),
            removeBranding: !(freePlan?.limits?.canRemoveBranding ?? false),
            premiumThemes: !(freePlan?.limits?.premiumThemes ?? false),
          },
        },
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    return handleError(error);
  }
}
