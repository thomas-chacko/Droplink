import mongoose from "mongoose";
import { z } from "zod";
import { hashPassword } from "@/lib/bcrypt";
import connectDB from "@/server/db/connection";
import User from "@/server/models/User";

const seedEnv = z.object({
    SEED_ADMIN_EMAIL: z.string().email(),
    SEED_ADMIN_USERNAME: z.string().regex(/^[a-zA-Z0-9_]{3,30}$/),
    SEED_ADMIN_PASSWORD: z.string().min(8, "must be at least 8 characters"),
});

async function main() {
    const parsed = seedEnv.safeParse(process.env);
    if (!parsed.success) {
        const details = parsed.error.issues.map((i) => `  - ${i.path.join(".")}: ${i.message}`).join("\n");
        throw new Error(`Set the SEED_ADMIN_* variables in .env.local:\n${details}`);
    }
    const { SEED_ADMIN_EMAIL, SEED_ADMIN_USERNAME, SEED_ADMIN_PASSWORD } = parsed.data;

    await connectDB();

    const email = SEED_ADMIN_EMAIL.toLowerCase();
    const existing = await User.findOne({ email });

    if (existing) {
        // Never touch an existing password; only make sure the account can administer.
        existing.role = "superadmin";
        existing.status = "active";
        existing.emailVerified = true;
        await existing.save();
        console.log(`Existing user ${email} promoted to superadmin (password unchanged)`);
    } else {
        await User.create({
            username: SEED_ADMIN_USERNAME.toLowerCase(),
            email,
            password: await hashPassword(SEED_ADMIN_PASSWORD),
            role: "superadmin",
            status: "active",
            emailVerified: true,
            emailVerifiedAt: new Date(),
        });
        console.log(`Superadmin created: ${email}`);
    }

    await mongoose.disconnect();
}

main().catch(async (error) => {
    console.error(error instanceof Error ? error.message : error);
    await mongoose.disconnect();
    process.exit(1);
});
