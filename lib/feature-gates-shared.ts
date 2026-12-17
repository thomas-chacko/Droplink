import type { BackgroundEffectKey, ButtonStyleKey } from "@/lib/theme-presets";

export type FeatureTier = "free" | "pro";

export interface FeatureGatesConfig {
  backgroundEffects: Record<Exclude<BackgroundEffectKey, "none">, FeatureTier>;
  buttonStyles: Record<ButtonStyleKey, FeatureTier>;
  features: {
    customBackgroundImage: FeatureTier;
    customGradients: FeatureTier;
    weeklyDigest: FeatureTier;
    csvExport: FeatureTier;
  };
}

export const DEFAULT_FEATURE_GATES: FeatureGatesConfig = {
  backgroundEffects: {
    sakura: "pro",
    snow: "pro",
    fireflies: "pro",
    stars: "pro",
    bokeh: "pro",
  },
  buttonStyles: {
    rounded: "free",
    soft: "free",
    square: "free",
    outline: "free",
    glass: "pro",
    shadow: "pro",
    glow: "pro",
  },
  features: {
    customBackgroundImage: "pro",
    customGradients: "pro",
    weeklyDigest: "pro",
    csvExport: "pro",
  },
};

export function isBackgroundEffectPro(
  gates: FeatureGatesConfig,
  effect?: BackgroundEffectKey | string | null
): boolean {
  if (!effect || effect === "none") return false;
  const key = effect as Exclude<BackgroundEffectKey, "none">;
  return (gates.backgroundEffects[key] ?? "pro") === "pro";
}

export function isButtonStylePro(
  gates: FeatureGatesConfig,
  style?: ButtonStyleKey | string | null
): boolean {
  if (!style) return false;
  const key = style as ButtonStyleKey;
  return (gates.buttonStyles[key] ?? "free") === "pro";
}
