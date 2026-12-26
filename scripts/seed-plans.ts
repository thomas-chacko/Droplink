import mongoose from "mongoose";
import { FREE_MAX_LINKS } from "@/constants/enums";
import connectDB from "@/server/db/connection";
import Plan from "@/server/models/Plan";

// Prices are minor units (paise / cents). Re-running never overwrites values an admin has edited.
const plans = [
    {
        key: "free",
        name: "Free",
        description: "Great for getting started with your bio link",
        features: [
            "Custom username URL",
            `Up to ${FREE_MAX_LINKS} active links`,
            "2 free gradient themes",
            "7-day analytics retention",
            "Mobile-optimized profile & QR code",
        ],
        limits: {
            maxLinks: FREE_MAX_LINKS,
            maxTeamSeats: 1,
            analyticsRetentionDays: 7,
            canSchedule: false,
            canRemoveBranding: false,
            premiumThemes: false,
            apiAccess: false,
        },
        prices: [
            { currency: "INR", monthly: 0, yearly: 0, regions: ["IN"] },
            { currency: "USD", monthly: 0, yearly: 0, regions: ["default"] },
        ],
        trialDays: 0,
        isActive: true,
        sortOrder: 0,
    },
    {
        key: "pro",
        name: "Pro Lifetime",
        description: "Pay once, unlock all Pro features forever — no monthly fees",
        features: [
            "Unlimited links & sections",
            "Custom gradients & background images",
            "Image shadow overlay & blur controls",
            "Link scheduling (start & end dates)",
            "365-day analytics & CSV export",
            "Remove Droplink branding",
            "Custom SEO title & meta description",
            "Priority support",
        ],
        limits: {
            maxLinks: -1,
            maxTeamSeats: 1,
            analyticsRetentionDays: 365,
            canSchedule: true,
            canRemoveBranding: true,
            premiumThemes: true,
            apiAccess: false,
        },
        prices: [
            { currency: "INR", monthly: 4900, yearly: 4900, regions: ["IN"] },
            { currency: "USD", monthly: 199, yearly: 199, regions: ["default"] },
        ],
        trialDays: 7,
        isActive: true,
        sortOrder: 1,
    },
    {
        key: "business",
        name: "Business",
        description: "Legacy tier (disabled in favor of Pro Lifetime)",
        features: [],
        limits: {
            maxLinks: -1,
            maxTeamSeats: 5,
            analyticsRetentionDays: 365,
            canSchedule: true,
            canRemoveBranding: true,
            premiumThemes: true,
            apiAccess: true,
        },
        prices: [{ currency: "USD", monthly: 0, yearly: 0, regions: ["default"] }],
        trialDays: 0,
        isActive: false,
        sortOrder: 2,
    },
];

async function main() {
    await connectDB();

    for (const plan of plans) {
        const res = await Plan.updateOne({ key: plan.key }, { $setOnInsert: plan }, { upsert: true });
        const status = res.upsertedCount > 0 ? "created" : "already exists (kept)";
        console.log(`Plan ${plan.key}: ${status}`);
    }

    await mongoose.disconnect();
}

main().catch((err) => {
    console.error("Failed to seed plans:", err);
    process.exit(1);
});
