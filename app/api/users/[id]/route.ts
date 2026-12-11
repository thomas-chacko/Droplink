import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { forbidden, handleError, notFound } from "@/lib/errors";
import { ok } from "@/lib/response";
import { updateUserSchema } from "@/lib/validators/user";
import { objectIdSchema, parseBody } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import UserModel from "@/server/models/User";

type Params = Promise<{ id: string }>;

// Self-only: a user can read, edit, and delete only their own account.
async function authorizeSelf(request: NextRequest, params: Params) {
    const auth = await requireAuth(request);
    const { id: rawId } = await params;
    const id = objectIdSchema.parse(rawId);

    if (auth.userId !== id) {
        throw forbidden("You can only access your own account", "FORBIDDEN");
    }

    return id;
}

export async function GET(request: NextRequest, { params }: { params: Params }) {
    try {
        const id = await authorizeSelf(request, params);
        await connectDB();

        const user = await UserModel.findById(id).select("-password");
        if (!user) {
            throw notFound("User not found", "NOT_FOUND");
        }

        return ok(user, "User fetched successfully");
    } catch (error) {
        return handleError(error);
    }
}

export async function PUT(request: NextRequest, { params }: { params: Params }) {
    try {
        const id = await authorizeSelf(request, params);
        const data = await parseBody(request, updateUserSchema);
        await connectDB();

        if (data.settings?.isPublic === true) {
            const currentUser = await UserModel.findById(id).select("emailVerified");
            if (currentUser && !currentUser.emailVerified) {
                throw forbidden("Please verify your email before making your profile public", "EMAIL_NOT_VERIFIED");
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
            id,
            { $set },
            { new: true, runValidators: true }
        ).select("-password");

        if (!updatedUser) {
            throw notFound("User not found", "NOT_FOUND");
        }

        return ok(updatedUser, "User updated successfully");
    } catch (error) {
        return handleError(error);
    }
}

export async function DELETE(request: NextRequest, { params }: { params: Params }) {
    try {
        const id = await authorizeSelf(request, params);
        await connectDB();

        // Soft delete: guards and login reject accounts with deletedAt set.
        const deletedUser = await UserModel.findByIdAndUpdate(
            id,
            { $set: { deletedAt: new Date() } },
            { new: true }
        );

        if (!deletedUser) {
            throw notFound("User not found", "NOT_FOUND");
        }

        return ok(null, "User deleted successfully");
    } catch (error) {
        return handleError(error);
    }
}