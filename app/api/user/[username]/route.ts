import connectDB from "@/server/db/connection";
import LinkModel from "@/server/models/Link";
import UserModel from "@/server/models/User";
import { NextRequest } from "next/server";
import { handleError, notFound } from "@/lib/errors";
import { isBlocked } from "@/lib/auth/guards";
import { ok } from "@/lib/response";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ username: string }> }) {
    try {
        await connectDB();

        const { username } = await params;

        const user = await UserModel.findOne({ username: username.toLowerCase() }, { password: 0, email: 0 });

        // Private, unverified, blocked, and deleted profiles all return the same 404.
        if (!user || !user.emailVerified || !user.settings?.isPublic || isBlocked(user.status) || user.deletedAt) {
            throw notFound("User not found", "NOT_FOUND");
        }

        // Hide links that are inactive, archived, or flagged by moderation.
        const links = await LinkModel.find({
            userId: user._id,
            isActive: true,
            isArchived: { $ne: true },
            isFlagged: { $ne: true },
        })
            .sort({ order: 1, createdAt: -1 })
            .select("-userId -isActive -isArchived -isFlagged -__v")
            .lean();

        return ok(
            {
                user: {
                    username: user.username,
                    name: user.name,
                    bio: user.bio,
                    avatar: user.avatar,
                    coverImage: user.coverImage,
                    isPremium: user.isPremium,
                    location: user.location,
                    theme: user.theme,
                    socialLinks: user.socialLinks,
                },
                links,
            },
            "Profile fetched successfully"
        );
    } catch (error) {
        return handleError(error);
    }
}
