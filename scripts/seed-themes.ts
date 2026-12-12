import mongoose from "mongoose";
import connectDB from "@/server/db/connection";
import Theme from "@/server/models/Theme";

const themes = [
    {
        name: "Minimal Light",
        slug: "minimal-light",
        isPremium: false,
        sortOrder: 0,
        config: {
            bgStyle: "light",
            buttonStyle: "rounded",
            bgColor: "#2563eb",
            textColor: "#0f172a",
            fontFamily: "Inter",
        },
    },
    {
        name: "Midnight Dark",
        slug: "midnight-dark",
        isPremium: false,
        sortOrder: 1,
        config: {
            bgStyle: "dark",
            buttonStyle: "rounded",
            bgColor: "#3b82f6",
            textColor: "#f8fafc",
            fontFamily: "Inter",
        },
    },
    {
        name: "Ocean Gradient",
        slug: "ocean-gradient",
        isPremium: false,
        sortOrder: 2,
        config: {
            bgStyle: "gradient",
            buttonStyle: "rounded",
            bgColor: "#2563eb",
            textColor: "#ffffff",
            gradient: "linear-gradient(135deg, #1d4ed8 0%, #4338ca 50%, #7e22ce 100%)",
            fontFamily: "Inter",
        },
    },
    {
        name: "Emerald Forest",
        slug: "emerald-forest",
        isPremium: false,
        sortOrder: 3,
        config: {
            bgStyle: "gradient",
            buttonStyle: "rounded",
            bgColor: "#10b981",
            textColor: "#ffffff",
            gradient: "linear-gradient(135deg, #065f46 0%, #0f766e 50%, #0e7490 100%)",
            fontFamily: "Poppins",
        },
    },
    {
        name: "Warm Sand",
        slug: "warm-sand",
        isPremium: false,
        sortOrder: 4,
        config: {
            bgStyle: "light",
            buttonStyle: "square",
            bgColor: "#d97706",
            textColor: "#1c1917",
            fontFamily: "Georgia",
        },
    },
    {
        name: "Sunset Glow",
        slug: "sunset-glow",
        isPremium: true,
        sortOrder: 5,
        config: {
            bgStyle: "gradient",
            buttonStyle: "rounded",
            bgColor: "#f97316",
            textColor: "#ffffff",
            gradient: "linear-gradient(135deg, #ea580c 0%, #db2777 55%, #7c3aed 100%)",
            fontFamily: "Poppins",
        },
    },
    {
        name: "Neon Cyber",
        slug: "neon-cyber",
        isPremium: true,
        sortOrder: 6,
        config: {
            bgStyle: "dark",
            buttonStyle: "outline",
            bgColor: "#06b6d4",
            textColor: "#ecfeff",
            fontFamily: "Space Grotesk",
        },
    },
    {
        name: "Editorial Square",
        slug: "editorial-square",
        isPremium: true,
        sortOrder: 7,
        config: {
            bgStyle: "light",
            buttonStyle: "square",
            bgColor: "#18181b",
            textColor: "#18181b",
            fontFamily: "Playfair Display",
        },
    },
    {
        name: "Rose Velvet",
        slug: "rose-velvet",
        isPremium: true,
        sortOrder: 8,
        config: {
            bgStyle: "gradient",
            buttonStyle: "rounded",
            bgColor: "#ec4899",
            textColor: "#ffffff",
            gradient: "linear-gradient(135deg, #9d174d 0%, #6b21a8 55%, #312e81 100%)",
            fontFamily: "Poppins",
        },
    },
    {
        name: "Monochrome Mono",
        slug: "monochrome-mono",
        isPremium: true,
        sortOrder: 9,
        config: {
            bgStyle: "dark",
            buttonStyle: "square",
            bgColor: "#e2e8f0",
            textColor: "#f8fafc",
            fontFamily: "JetBrains Mono",
        },
    },
];

async function main() {
    await connectDB();
    for (const theme of themes) {
        const res = await Theme.updateOne({ slug: theme.slug }, { $setOnInsert: theme }, { upsert: true });
        console.log(`${theme.slug}: ${res.upsertedCount ? "created" : "already exists"}`);
    }
    await mongoose.disconnect();
}

main().catch(async (error) => {
    console.error(error);
    await mongoose.disconnect();
    process.exit(1);
});
