import mongoose from "mongoose";
import connectDB from "@/server/db/connection";
import Plan from "@/server/models/Plan";

// Prices are minor units (cents / paise). Re-running never overwrites values an admin has edited.
const plans = [
    {
        key: "free",
        name: "Free",
        description: "Perfect for getting started",
        features: ["Custom username", "Mobile optimized", "Email support"],
        limits: {
            maxLinks: 2,
            maxCustomDomains: 0,
            maxTeamSeats: 1,
            analyticsRetentionDays: 7,
            canSchedule: false,
            canRemoveBranding: false,
            premiumThemes: false,
            apiAccess: false,
        },
        prices: [{ currency: "USD", monthly: 0, yearly: 0, regions: ["default"] }],
        trialDays: 0,
        sortOrder: 0,
    },
    {
        key: "pro",
        name: "Pro",
        description: "For serious creators",
        features: ["Everything in Free", "Remove Droplink branding", "Custom domains", "Priority support", "Link scheduling", "SEO optimization"],
        limits: {
            maxLinks: -1,
            maxCustomDomains: 1,
            maxTeamSeats: 1,
            analyticsRetentionDays: 90,
            canSchedule: true,
            canRemoveBranding: true,
            premiumThemes: true,
            apiAccess: false,
        },
        prices: [
            { currency: "USD", monthly: 900, yearly: 9000, regions: ["default"] },
            { currency: "INR", monthly: 39900, yearly: 399000, regions: ["IN"] },
            { currency: "AED", monthly: 3500, yearly: 35000, regions: ["AE"] },
            { currency: "EUR", monthly: 900, yearly: 9000, regions: ["EU"] },
            { currency: "GBP", monthly: 800, yearly: 8000, regions: ["GB"] },
        ],
        trialDays: 14,
        sortOrder: 1,
    },
    {
        key: "business",
        name: "Business",
        description: "For teams and businesses",
        features: ["Everything in Pro", "Team collaboration", "Multiple users", "API access", "White label", "Dedicated account manager", "Custom integrations"],
        limits: {
            maxLinks: -1,
            maxCustomDomains: 5,
            maxTeamSeats: 5,
            analyticsRetentionDays: 365,
            canSchedule: true,
            canRemoveBranding: true,
            premiumThemes: true,
            apiAccess: true,
        },
        prices: [
            { currency: "USD", monthly: 2900, yearly: 29000, regions: ["default"] },
            { currency: "INR", monthly: 149900, yearly: 1499000, regions: ["IN"] },
            { currency: "AED", monthly: 10900, yearly: 109000, regions: ["AE"] },
            { currency: "EUR", monthly: 2900, yearly: 29000, regions: ["EU"] },
            { currency: "GBP", monthly: 2400, yearly: 24000, regions: ["GB"] },
        ],
        trialDays: 14,
        sortOrder: 2,
    },
];

async function main() {
    await connectDB();

    for (const plan of plans) {
        const result = await Plan.updateOne({ key: plan.key }, { $setOnInsert: plan }, { upsert: true });
        console.log(`${plan.key}: ${result.upsertedCount ? "created" : "already exists (left unchanged)"}`);
    }

    await mongoose.disconnect();
}

main().catch(async (error) => {
    console.error(error);
    await mongoose.disconnect();
    process.exit(1);
});
