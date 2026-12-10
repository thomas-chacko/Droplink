import mongoose from "mongoose";
import connectDB from "@/server/db/connection";
import User from "@/server/models/User";

// Fields that users created before 0B do not have. Only missing fields are written; re-running is safe.
const DEFAULTS: Record<string, unknown> = {
    role: "user",
    status: "active",
    plan: "free",
    emailVerified: false,
    loginCount: 0,
    "settings.isPublic": true,
};

async function main() {
    await connectDB();

    for (const [field, value] of Object.entries(DEFAULTS)) {
        const result = await User.collection.updateMany(
            { [field]: { $exists: false } },
            { $set: { [field]: value } }
        );
        console.log(`${field}: ${result.modifiedCount} user(s) updated`);
    }

    await mongoose.disconnect();
}

main().catch(async (error) => {
    console.error(error instanceof Error ? error.message : error);
    await mongoose.disconnect();
    process.exit(1);
});
