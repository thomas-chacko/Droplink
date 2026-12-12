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
            bgColor: "#f1f5f9",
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
            bgColor: "#020617",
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
            gradient: "from-blue-600 via-indigo-700 to-purple-800",
            fontFamily: "Inter",
        },
    },
    {
        name: "Sunset Glow",
        slug: "sunset-glow",
        isPremium: true,
        sortOrder: 3,
        config: {
            bgStyle: "gradient",
            buttonStyle: "rounded",
            bgColor: "#ea580c",
            textColor: "#ffffff",
            gradient: "from-orange-500 via-pink-600 to-purple-700",
            fontFamily: "Poppins",
        },
    },
    {
        name: "Neon Cyber",
        slug: "neon-cyber",
        isPremium: true,
        sortOrder: 4,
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
        sortOrder: 5,
        config: {
            bgStyle: "light",
            buttonStyle: "square",
            bgColor: "#18181b",
            textColor: "#18181b",
            fontFamily: "Georgia",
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
