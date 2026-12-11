import { NextResponse } from "next/server";
import { comparePassword } from "@/lib/bcrypt";
import { isBlocked } from "@/lib/auth/guards";
import { setAuthCookies } from "@/lib/auth/session";
import { issueSessionTokens } from "@/lib/auth/tokens";
import { forbidden, handleError, unauthorized } from "@/lib/errors";
import { enforceRateLimit, getClientIp } from "@/lib/rate-limit";
import { toAuthUser } from "@/lib/users/serialize";
import { loginSchema } from "@/lib/validators/auth";
import { parseBody } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import UserModel from "@/server/models/User";

export async function POST(req: Request) {
    try {
        const ip = getClientIp(req);
        const { email, password } = await parseBody(req, loginSchema);

        await enforceRateLimit(
            { key: `login:${ip}:${email}`, limit: 5, windowSeconds: 60 },
            "Too many login attempts. Please wait a minute and try again."
        );

        await connectDB();

        const user = await UserModel.findOne({ email });
        const isPasswordValid = user?.password ? await comparePassword(password, user.password) : false;

        // Same message for unknown email, wrong password, and deleted accounts.
        if (!user || !isPasswordValid || user.deletedAt) {
            throw unauthorized("Invalid credentials", "INVALID_CREDENTIALS");
        }

        // Checked only after the password is verified, so status is not revealed to guessers.
        if (isBlocked(user.status)) {
            throw forbidden("Account is not allowed to access this service", "ACCOUNT_BLOCKED");
        }

        await UserModel.updateOne(
            { _id: user._id },
            { $set: { lastLoginAt: new Date() }, $inc: { loginCount: 1 } }
        );

        const { accessToken, refreshToken } = await issueSessionTokens(user, req);

        // Top-level user is read by services/authServices.ts; do not wrap in data.
        const response = NextResponse.json(
            {
                success: true,
                message: "Login successful",
                user: toAuthUser(user),
            },
            { status: 200 }
        );
        return setAuthCookies(response, accessToken, refreshToken);
    } catch (error) {
        return handleError(error);
    }
}
