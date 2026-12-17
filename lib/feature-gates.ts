import {
  DEFAULT_FEATURE_GATES,
  type FeatureGatesConfig,
} from "@/lib/feature-gates-shared";
import connectDB from "@/server/db/connection";
import SettingModel from "@/server/models/Setting";

export {
  DEFAULT_FEATURE_GATES,
  isBackgroundEffectPro,
  isButtonStylePro,
  type FeatureGatesConfig,
  type FeatureTier,
} from "@/lib/feature-gates-shared";

export async function getFeatureGates(): Promise<FeatureGatesConfig> {
  await connectDB();
  const doc = (await SettingModel.findOne({ key: "featureGates" }).lean()) as {
    value?: Partial<FeatureGatesConfig>;
  } | null;

  const val = doc?.value ?? {};

  return {
    backgroundEffects: {
      ...DEFAULT_FEATURE_GATES.backgroundEffects,
      ...(val.backgroundEffects ?? {}),
    },
    buttonStyles: {
      ...DEFAULT_FEATURE_GATES.buttonStyles,
      ...(val.buttonStyles ?? {}),
    },
    features: {
      ...DEFAULT_FEATURE_GATES.features,
      ...(val.features ?? {}),
    },
  };
}
