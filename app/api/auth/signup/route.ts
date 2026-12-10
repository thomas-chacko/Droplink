import { NextResponse } from "next/server";
import connectDB from "@/server/db/connection";
import UserModel from "@/server/models/User";
import { hashPassword } from "@/lib/bcrypt";
import { conflict, handleError } from "@/lib/errors";
import { setSessionCookie } from "@/lib/auth/session";
import { generateToken } from "@/lib/jwt";
import { toAuthUser } from "@/lib/users/serialize";
import { signupSchema } from "@/lib/validators/auth";
import { parseBody } from "@/lib/validators/common";

export async function POST(req: Request) {
    try {
        const { username, email, password } = await parseBody(req, signupSchema);
        await connectDB();

        // One generic message, so the response does not reveal which field is taken.
        const existingUser = await UserModel.exists({ $or: [{ email }, { username }] });
        if (existingUser) {
            throw conflict("Email or username is already taken", "DUPLICATE_ACCOUNT");
        }

        const newUser = await UserModel.create({
            username,
            email,
            password: await hashPassword(password),
        });

        const token = generateToken({ userId: newUser._id.toString(), role: newUser.role });

        // Top-level user is read by services/authServices.ts; do not wrap in data. The token only travels in the cookie.
        const response = NextResponse.json({
            success: true,
            message: "User registered successfully",
            user: toAuthUser(newUser),
        }, {
            status: 201
        });
        return setSessionCookie(response, token);
    } catch (error) {
        return handleError(error);
    }
}