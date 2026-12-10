import mongoose from "mongoose";
import connectDB from "@/server/db/connection";
import * as models from "@/server/models";

// Builds every index declared in the schemas (also proves all models compile and register).
async function main() {
    await connectDB();

    for (const [name, model] of Object.entries(models)) {
        await model.syncIndexes();
        console.log(`indexes synced: ${name}`);
    }

    await mongoose.disconnect();
}

main().catch(async (error) => {
    console.error(error);
    await mongoose.disconnect();
    process.exit(1);
});
