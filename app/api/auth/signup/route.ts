import { NextResponse } from "next/server";
import { verificationCodeEmail } from "@/emails/templates";
import { hashPassword } from "@/lib/bcrypt";
import { sendEmail } from "@/lib/email";
import { conflict, forbidden, handleError } from "@/lib/errors";
import { getPlatformSettings, isExtraReservedUsername } from "@/lib/platform-settings";
import { setAuthCookies } from "@/lib/auth/session";
import { createEmailVerificationCode, issueSessionTokens } from "@/lib/auth/tokens";
import { enforceRateLimit, getClientIp } from "@/lib/rate-limit";
import { toAuthUser } from "@/lib/users/serialize";
import { signupSchema } from "@/lib/validators/auth";
import { parseBody } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import UserModel from "@/server/models/User";

export async function POST(req: Request) {
    try {
        const ip = getClientIp(req);
        await enforceRateLimit(
            { key: `signup:${ip}`, limit: 5, windowSeconds: 3600 },
            "Too many signup attempts. Please try again later."
        );

        const { username, email, password } = await parseBody(req, signupSchema);
        await connectDB();

        const platform = await getPlatformSettings();
        if (!platform.signupsEnabled) {
            throw forbidden("New registrations are temporarily disabled", "SIGNUPS_DISABLED");
        }
        if (isExtraReservedUsername(username, platform.reservedUsernames)) {
            throw conflict("This username is reserved", "USERNAME_RESERVED");
        }

        // One generic message, so the response does not reveal which field is taken.
        const existingUser = await UserModel.exists({ $or: [{ email }, { username }] });
        if (existingUser) {
            throw conflict("Email or username is already taken", "DUPLICATE_ACCOUNT");
        }

        const newUser = await UserModel.create({
            username,
            email,
            password: await hashPassword(password),
            emailVerified: false,
            settings: { isPublic: false },
        });

        try {
            const code = await createEmailVerificationCode(newUser._id.toString());
            const template = verificationCodeEmail({ username: newUser.username, code });
            await sendEmail({ to: newUser.email, ...template });
        } catch (emailError) {
            // Do not fail account creation if SMTP is temporarily unavailable; user can resend from /verify-email.
            console.error("Failed to send verification email on signup:", emailError);
        }

        const { accessToken, refreshToken } = await issueSessionTokens(newUser, req);

        // Top-level user is read by services/authServices.ts; do not wrap in data.
        const response = NextResponse.json(
            {
                success: true,
                message: "User registered successfully",
                user: toAuthUser(newUser),
            },
            { status: 201 }
        );
        return setAuthCookies(response, accessToken, refreshToken);
    } catch (error) {
        return handleError(error);
    }
}
