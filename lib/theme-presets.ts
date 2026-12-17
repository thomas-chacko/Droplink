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
        isPremium: false,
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

export const BUTTON_STYLE_KEYS = [
    "rounded",
    "square",
    "outline",
    "glass",
    "shadow",
    "glow",
    "soft",
] as const;

export type ButtonStyleKey = (typeof BUTTON_STYLE_KEYS)[number];

export interface ButtonStyleOption {
    value: ButtonStyleKey;
    label: string;
    hint: string;
}

export const BUTTON_STYLE_OPTIONS: ButtonStyleOption[] = [
    { value: "rounded", label: "Rounded Card", hint: "Smooth corners with subtle lift" },
    { value: "soft", label: "Soft Pill", hint: "Full pill shape with springy hover" },
    { value: "square", label: "Sharp Square", hint: "Crisp architectural edges" },
    { value: "outline", label: "Outline", hint: "Transparent with bold border" },
    { value: "glass", label: "Frosted Glass", hint: "Blur backdrop + specular edge" },
    { value: "shadow", label: "Hard Retro Shadow", hint: "Offset block shadow press effect" },
    { value: "glow", label: "Neon Glow", hint: "Luminous border aura on hover" },
];

export const BACKGROUND_EFFECT_KEYS = [
    "none",
    "sakura",
    "snow",
    "fireflies",
    "stars",
    "bokeh",
] as const;

export type BackgroundEffectKey = (typeof BACKGROUND_EFFECT_KEYS)[number];

export interface BackgroundEffectOption {
    value: BackgroundEffectKey;
    label: string;
    hint: string;
}

export const BACKGROUND_EFFECT_OPTIONS: BackgroundEffectOption[] = [
    { value: "none", label: "None", hint: "Clean static background" },
    { value: "sakura", label: "Sakura Petals", hint: "Gentle falling cherry blossoms" },
    { value: "snow", label: "Snowfall", hint: "Soft drifting winter flakes" },
    { value: "fireflies", label: "Fireflies", hint: "Warm glowing floating orbs" },
    { value: "stars", label: "Starlight", hint: "Subtle twinkling night stars" },
    { value: "bokeh", label: "Soft Bokeh", hint: "Translucent rising light circles" },
];

export interface FontOption {
    label: string;
    value: string;
    googleQuery?: string;
}

export const FONT_OPTIONS: FontOption[] = [
    { label: "Inter (Modern Sans)", value: "Inter, system-ui, sans-serif", googleQuery: "Inter:wght@400;500;600;700" },
    { label: "Plus Jakarta Sans (Clean UI)", value: '"Plus Jakarta Sans", system-ui, sans-serif', googleQuery: "Plus+Jakarta+Sans:wght@400;500;600;700" },
    { label: "Poppins (Geometric)", value: "Poppins, system-ui, sans-serif", googleQuery: "Poppins:wght@400;500;600;700" },
    { label: "DM Sans (Minimal)", value: '"DM Sans", system-ui, sans-serif', googleQuery: "DM+Sans:wght@400;500;600;700" },
    { label: "Outfit (Rounded Sans)", value: "Outfit, system-ui, sans-serif", googleQuery: "Outfit:wght@400;500;600;700" },
    { label: "Space Grotesk (Tech)", value: '"Space Grotesk", system-ui, sans-serif', googleQuery: "Space+Grotesk:wght@400;500;600;700" },
    { label: "Syne (Editorial Bold)", value: "Syne, system-ui, sans-serif", googleQuery: "Syne:wght@500;600;700" },
    { label: "Playfair Display (Serif)", value: '"Playfair Display", Georgia, serif', googleQuery: "Playfair+Display:wght@400;600;700" },
    { label: "Fraunces (Soft Serif)", value: "Fraunces, Georgia, serif", googleQuery: "Fraunces:wght@400;600;700" },
    { label: "Lora (Book Serif)", value: "Lora, Georgia, serif", googleQuery: "Lora:wght@400;600;700" },
    { label: "Georgia (Classic Serif)", value: "Georgia, serif" },
    { label: "JetBrains Mono (Code)", value: '"JetBrains Mono", monospace', googleQuery: "JetBrains+Mono:wght@400;500;700" },
    { label: "Fira Code (Developer)", value: '"Fira Code", monospace', googleQuery: "Fira+Code:wght@400;500;700" },
    { label: "Caveat (Handwritten)", value: "Caveat, cursive", googleQuery: "Caveat:wght@500;700" },
];

export function getGoogleFontHref(fontFamily?: string | null): string | null {
    if (!fontFamily) return null;
    const matched = FONT_OPTIONS.find((f) => f.value === fontFamily);
    if (!matched?.googleQuery) return null;
    return `https://fonts.googleapis.com/css2?family=${matched.googleQuery}&display=swap`;
}

export function getButtonClasses(
    buttonStyle: string | undefined,
    bgStyle: "light" | "dark" | "gradient" | "image" | undefined
): string {
    const isLight = bgStyle === "light";
    const style = (buttonStyle || "rounded") as ButtonStyleKey;

    switch (style) {
        case "square":
            return isLight
                ? "rounded-md bg-white text-slate-900 hover:bg-slate-50 border border-slate-200 shadow-sm hover:-translate-y-0.5"
                : bgStyle === "dark"
                  ? "rounded-md bg-slate-900 text-white hover:bg-slate-800 border border-white/10 shadow-lg hover:-translate-y-0.5"
                  : "rounded-md bg-white/12 backdrop-blur-md text-white hover:bg-white/22 border border-white/20 shadow-lg hover:-translate-y-0.5";

        case "soft":
            return isLight
                ? "rounded-full bg-white text-slate-900 hover:bg-slate-50 border border-slate-200 shadow-md hover:shadow-lg hover:scale-[1.02]"
                : bgStyle === "dark"
                  ? "rounded-full bg-slate-900 text-white hover:bg-slate-800 border border-white/15 shadow-lg hover:scale-[1.02]"
                  : "rounded-full bg-white/15 backdrop-blur-md text-white hover:bg-white/25 border border-white/25 shadow-lg hover:scale-[1.02]";

        case "outline":
            return isLight
                ? "rounded-2xl border-2 border-slate-900 bg-transparent text-slate-900 hover:bg-slate-900 hover:text-white"
                : "rounded-2xl border-2 border-white/70 bg-transparent text-white hover:bg-white hover:text-slate-950";

        case "glass":
            return isLight
                ? "rounded-2xl bg-white/60 backdrop-blur-xl text-slate-900 border border-white shadow-[0_8px_30px_rgba(15,23,42,0.08)] hover:bg-white/85 hover:-translate-y-0.5"
                : "rounded-2xl bg-white/10 backdrop-blur-xl text-white border border-white/25 shadow-[0_8px_32px_rgba(0,0,0,0.28)] hover:bg-white/20 hover:border-white/45 hover:-translate-y-0.5";

        case "shadow":
            return isLight
                ? "rounded-xl bg-white text-slate-950 border-2 border-slate-950 shadow-[4px_4px_0px_#0f172a] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_#0f172a]"
                : "rounded-xl bg-slate-900 text-white border-2 border-white/85 shadow-[4px_4px_0px_rgba(255,255,255,0.85)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_rgba(255,255,255,0.85)]";

        case "glow":
            return isLight
                ? "rounded-2xl bg-white text-slate-900 border border-blue-400/60 shadow-[0_0_20px_rgba(37,99,235,0.18)] hover:shadow-[0_0_28px_rgba(37,99,235,0.35)] hover:border-blue-500 hover:-translate-y-0.5"
                : "rounded-2xl bg-slate-900/90 text-white border border-blue-400/50 shadow-[0_0_22px_rgba(59,130,246,0.25)] hover:shadow-[0_0_32px_rgba(59,130,246,0.5)] hover:border-blue-300 hover:-translate-y-0.5";

        case "rounded":
        default:
            return isLight
                ? "rounded-2xl bg-white text-slate-900 hover:bg-slate-50 border border-slate-200 shadow-sm hover:-translate-y-0.5"
                : bgStyle === "dark"
                  ? "rounded-2xl bg-slate-900 text-white hover:bg-slate-800 border border-white/10 shadow-lg hover:-translate-y-0.5"
                  : "rounded-2xl bg-white/12 backdrop-blur-md text-white hover:bg-white/22 border border-white/20 shadow-lg hover:-translate-y-0.5";
    }
}
