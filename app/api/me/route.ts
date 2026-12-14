import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { clearAuthCookies } from "@/lib/auth/session";
import { conflict, forbidden, handleError, notFound } from "@/lib/errors";
import { getPlatformSettings, isExtraReservedUsername } from "@/lib/platform-settings";
import { ok } from "@/lib/response";
import { parseBody } from "@/lib/validators/common";
import { updateUserSchema } from "@/lib/validators/user";
import connectDB from "@/server/db/connection";
import RefreshTokenModel from "@/server/models/RefreshToken";
import UserModel from "@/server/models/User";

export async function GET(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        await connectDB();

        const user = await UserModel.findById(auth.userId).select("-password");
        if (!user || user.deletedAt) {
            throw notFound("User not found", "NOT_FOUND");
        }

        return ok(user, "Profile fetched successfully");
    } catch (error) {
        return handleError(error);
    }
}

export async function PUT(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        const data = await parseBody(request, updateUserSchema);
        await connectDB();

        const existingUser = await UserModel.findById(auth.userId).select("username emailVerified deletedAt");
        if (!existingUser || existingUser.deletedAt) {
            throw notFound("User not found", "NOT_FOUND");
        }

        if (data.settings?.isPublic === true && !existingUser.emailVerified) {
            throw forbidden("Please verify your email before making your profile public", "EMAIL_NOT_VERIFIED");
        }

        if (data.username && data.username !== existingUser.username) {
            const platform = await getPlatformSettings();
            if (isExtraReservedUsername(data.username, platform.reservedUsernames)) {
                throw conflict("This username is reserved", "USERNAME_RESERVED");
            }
            const taken = await UserModel.exists({
                username: data.username,
                _id: { $ne: auth.userId },
            });
            if (taken) {
                throw conflict("Username is already taken", "USERNAME_TAKEN");
            }
        }

        // Flatten settings into dotted paths so one setting does not overwrite the whole object.
        const { settings, ...fields } = data;
        const $set: Record<string, unknown> = { ...fields };
        if (settings) {
            for (const [key, value] of Object.entries(settings)) {
                $set[`settings.${key}`] = value;
            }
        }

        const updatedUser = await UserModel.findByIdAndUpdate(
            auth.userId,
            { $set },
            { new: true, runValidators: true }
        ).select("-password");

        if (!updatedUser) {
            throw notFound("User not found", "NOT_FOUND");
        }

        return ok(updatedUser, "Profile updated successfully");
    } catch (error) {
        return handleError(error);
    }
}

export async function DELETE(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        await connectDB();

        const now = new Date();
        const deletedUser = await UserModel.findByIdAndUpdate(
            auth.userId,
            { $set: { deletedAt: now } },
            { new: true }
        );

        if (!deletedUser) {
            throw notFound("User not found", "NOT_FOUND");
        }

        await RefreshTokenModel.updateMany(
            { userId: auth.userId, revokedAt: { $exists: false } },
            { $set: { revokedAt: now } }
        );

        const response = ok(null, "Account deleted successfully");
        return clearAuthCookies(response);
    } catch (error) {
        return handleError(error);
    }
}
