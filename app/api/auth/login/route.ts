import { NextResponse } from "next/server";
import { comparePassword } from "@/lib/bcrypt";
import { isBlocked } from "@/lib/auth/guards";
import { forbidden, handleError, unauthorized } from "@/lib/errors";
import { setSessionCookie } from "@/lib/auth/session";
import { generateToken } from "@/lib/jwt";
import { toAuthUser } from "@/lib/users/serialize";
import { loginSchema } from "@/lib/validators/auth";
import { parseBody } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import UserModel from "@/server/models/User";

export async function POST(req: Request) {
    try {
        const { email, password } = await parseBody(req, loginSchema);
        await connectDB();

        const user = await UserModel.findOne({ email });
        const isPasswordValid = user ? await comparePassword(password, user.password) : false;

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

        const token = generateToken({ userId: user._id.toString(), role: user.role });

        // Top-level user is read by services/authServices.ts; do not wrap in data. The token only travels in the cookie.
        const response = NextResponse.json({
            success: true,
            message: "Login successful",
            user: toAuthUser(user),
        }, {
            status: 200
        });
        return setSessionCookie(response, token);
    } catch (error) {
        return handleError(error);
    }
}