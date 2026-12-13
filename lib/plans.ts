import type { NextRequest } from "next/server";
import connectDB from "@/server/db/connection";
import PlanModel from "@/server/models/Plan";
import type { PlanLimits } from "@/types/plan";

export interface PlanPriceRow {
    currency: string;
    monthly: number;
    yearly: number;
    regions: string[];
}

export interface SerializedPlan {
    key: string;
    name: string;
    description?: string;
    features: string[];
    limits: PlanLimits;
    trialDays: number;
    price: {
        currency: string;
        monthly: number;
        yearly: number;
    };
    prices: PlanPriceRow[];
}

const EU_COUNTRIES = new Set([
    "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR",
    "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL",
    "PL", "PT", "RO", "SK", "SI", "ES", "SE",
]);

export function detectCountry(request: NextRequest): string {
    const paramCountry = request.nextUrl.searchParams.get("country")?.trim().toUpperCase();
    if (paramCountry && paramCountry.length === 2) return paramCountry;

    const vercelCountry = request.headers.get("x-vercel-ip-country")?.trim().toUpperCase();
    if (vercelCountry && vercelCountry.length === 2) return vercelCountry;

    const cfCountry = request.headers.get("cf-ipcountry")?.trim().toUpperCase();
    if (cfCountry && cfCountry.length === 2) return cfCountry;

    return "US";
}

export function resolvePlanPrice(
    prices: PlanPriceRow[],
    country: string,
    preferredCurrency?: string | null
): { currency: string; monthly: number; yearly: number } {
    if (prices.length === 0) {
        return { currency: "USD", monthly: 0, yearly: 0 };
    }

    if (preferredCurrency) {
        const upper = preferredCurrency.trim().toUpperCase();
        const byCurrency = prices.find((p) => p.currency === upper);
        if (byCurrency) {
            return { currency: byCurrency.currency, monthly: byCurrency.monthly, yearly: byCurrency.yearly };
        }
    }

    const byCountry = prices.find((p) => p.regions.includes(country));
    if (byCountry) {
        return { currency: byCountry.currency, monthly: byCountry.monthly, yearly: byCountry.yearly };
    }

    if (EU_COUNTRIES.has(country)) {
        const byEu = prices.find((p) => p.regions.includes("EU"));
        if (byEu) {
            return { currency: byEu.currency, monthly: byEu.monthly, yearly: byEu.yearly };
        }
    }

    const fallback =
        prices.find((p) => p.regions.includes("default")) ??
        prices.find((p) => p.currency === "USD") ??
        prices[0];

    return { currency: fallback.currency, monthly: fallback.monthly, yearly: fallback.yearly };
}

export async function getPlansForRequest(request: NextRequest): Promise<{
    country: string;
    currency: string;
    availableCurrencies: string[];
    plans: SerializedPlan[];
}> {
    await connectDB();

    const country = detectCountry(request);
    const preferredCurrency = request.nextUrl.searchParams.get("currency")?.trim().toUpperCase() || null;

    const rawPlans = await PlanModel.find({ isActive: true, key: { $in: ["free", "pro"] } })
        .sort({ sortOrder: 1 })
        .select("key name description features limits prices trialDays")
        .lean() as unknown as Array<{
            key: string;
            name: string;
            description?: string;
            features: string[];
            limits: PlanLimits;
            prices: PlanPriceRow[];
            trialDays: number;
        }>;

    const currencySet = new Set<string>(["USD"]);
    const plans: SerializedPlan[] = rawPlans.map((plan) => {
        for (const p of plan.prices ?? []) {
            currencySet.add(p.currency);
        }
        const resolved = resolvePlanPrice(plan.prices ?? [], country, preferredCurrency);
        return {
            key: plan.key,
            name: plan.name,
            description: plan.description,
            features: plan.features ?? [],
            limits: plan.limits,
            trialDays: plan.trialDays ?? 0,
            price: resolved,
            prices: plan.prices ?? [],
        };
    });

    const activeCurrency = plans.find((p) => p.price.monthly > 0)?.price.currency ?? preferredCurrency ?? "USD";

    return {
        country,
        currency: activeCurrency,
        availableCurrencies: Array.from(currencySet),
        plans,
    };
}
