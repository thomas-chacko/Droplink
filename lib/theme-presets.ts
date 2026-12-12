export interface GradientPreset {
    name: string;
    value: string;
    isPremium: boolean;
}

export const GRADIENT_PRESETS: GradientPreset[] = [
    {
        name: "Droplink Indigo",
        value: "linear-gradient(135deg, #312e81 0%, #1e3a8a 50%, #4c1d95 100%)",
        isPremium: false,
    },
    {
        name: "Ocean Blue",
        value: "linear-gradient(135deg, #1d4ed8 0%, #4338ca 50%, #7e22ce 100%)",
        isPremium: false,
    },
    {
        name: "Sunset Glow",
        value: "linear-gradient(135deg, #ea580c 0%, #db2777 55%, #7c3aed 100%)",
        isPremium: true,
    },
    {
        name: "Emerald Forest",
        value: "linear-gradient(135deg, #065f46 0%, #0f766e 50%, #0e7490 100%)",
        isPremium: true,
    },
    {
        name: "Rose Velvet",
        value: "linear-gradient(135deg, #9d174d 0%, #6b21a8 55%, #312e81 100%)",
        isPremium: true,
    },
];

const FREE_GRADIENT_VALUES = new Set(
    GRADIENT_PRESETS.filter((preset) => !preset.isPremium).map((preset) => preset.value)
);

export function isFreeGradientPreset(gradient?: string | null): boolean {
    return Boolean(gradient && FREE_GRADIENT_VALUES.has(gradient));
}

export function resolveGradientCss(gradient?: string | null, fallback = GRADIENT_PRESETS[0].value): string {
    if (!gradient) return fallback;
    const trimmed = gradient.trim();
    if (/gradient\(/i.test(trimmed) || trimmed.startsWith("#") || trimmed.startsWith("rgb")) {
        return trimmed;
    }
    const lower = trimmed.toLowerCase();
    if (lower.includes("sunset") || lower.includes("orange") || lower.includes("amber")) {
        return GRADIENT_PRESETS[2].value;
    }
    if (lower.includes("emerald") || lower.includes("green") || lower.includes("teal")) {
        return GRADIENT_PRESETS[3].value;
    }
    if (lower.includes("rose") || lower.includes("pink")) {
        return GRADIENT_PRESETS[4].value;
    }
    if (lower.includes("ocean") || lower.includes("blue") || lower.includes("cyan")) {
        return GRADIENT_PRESETS[1].value;
    }
    return fallback;
}
