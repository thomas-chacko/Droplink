import { NextRequest } from "next/server";
import { Types } from "mongoose";
import { z } from "zod";
import { ADMIN_ROLES } from "@/constants/enums";
import { normalizeReferrerSource } from "@/lib/analytics";
import { writeAuditLog } from "@/lib/audit";
import { requireAuth, requireRole } from "@/lib/auth/guards";
import { forbidden, handleError, notFound } from "@/lib/errors";
import { ok } from "@/lib/response";
import { objectIdSchema, parseBody } from "@/lib/validators/common";
import connectDB from "@/server/db/connection";
import AuditLogModel from "@/server/models/AuditLog";
import ClickEventModel from "@/server/models/ClickEvent";
import LinkModel from "@/server/models/Link";
import RefreshTokenModel from "@/server/models/RefreshToken";
import UserModel from "@/server/models/User";
import ViewEventModel from "@/server/models/ViewEvent";

type Params = Promise<{ id: string }>;

const limitOverridesSchema = z
    .object({
        maxLinks: z.number().int().min(-1).nullable(),
        maxTeamSeats: z.number().int().min(1).nullable(),
        analyticsRetentionDays: z.number().int().min(1).nullable(),
        canSchedule: z.boolean().nullable(),
        canRemoveBranding: z.boolean().nullable(),
        premiumThemes: z.boolean().nullable(),
        apiAccess: z.boolean().nullable(),
    })
    .partial();

const adminUpdateUserSchema = z.object({
    name: z.union([z.string().trim().min(1).max(30), z.literal("")]).optional(),
    bio: z.string().trim().max(300).optional(),
    emailVerified: z.boolean().optional(),
    limitOverrides: limitOverridesSchema.optional(),
});

export async function GET(request: NextRequest, { params }: { params: Params }) {
    try {
        const auth = await requireAuth(request);
        requireRole(auth, ADMIN_ROLES);
        const id = objectIdSchema.parse((await params).id);
        await connectDB();

        const user = await UserModel.findById(id).select("-password");
        if (!user || user.deletedAt) {
            throw notFound("User not found", "NOT_FOUND");
        }

        const userObjectId = new Types.ObjectId(id);
        const since14d = new Date(Date.now() - 14 * 86400_000);
        const since30d = new Date(Date.now() - 30 * 86400_000);

        const [
            links,
            auditLogs,
            viewSeries,
            clickSeries,
            viewReferrersRaw,
            clickReferrersRaw,
            viewDevicesRaw,
            clickDevicesRaw,
        ] = await Promise.all([
            LinkModel.find({ userId: id, isArchived: { $ne: true } }).sort({ order: 1 }),
            AuditLogModel.find({ targetType: { $in: ["user", "User"] }, targetId: id })
                .sort({ createdAt: -1 })
                .limit(20),
            ViewEventModel.aggregate<{ _id: string; count: number }>([
                { $match: { userId: userObjectId, createdAt: { $gte: since14d } } },
                { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, count: { $sum: 1 } } },
            ]),
            ClickEventModel.aggregate<{ _id: string; count: number }>([
                { $match: { userId: userObjectId, createdAt: { $gte: since14d } } },
                { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, count: { $sum: 1 } } },
            ]),
            ViewEventModel.aggregate<{ _id: string | null; count: number }>([
                { $match: { userId: userObjectId, createdAt: { $gte: since30d } } },
                { $group: { _id: "$referrer", count: { $sum: 1 } } },
            ]),
            ClickEventModel.aggregate<{ _id: string | null; count: number }>([
                { $match: { userId: userObjectId, createdAt: { $gte: since30d } } },
                { $group: { _id: "$referrer", count: { $sum: 1 } } },
            ]),
            ViewEventModel.aggregate<{ _id: string | null; count: number }>([
                { $match: { userId: userObjectId, createdAt: { $gte: since30d } } },
                { $group: { _id: "$device", count: { $sum: 1 } } },
            ]),
            ClickEventModel.aggregate<{ _id: string | null; count: number }>([
                { $match: { userId: userObjectId, createdAt: { $gte: since30d } } },
                { $group: { _id: "$device", count: { $sum: 1 } } },
            ]),
        ]);

        const referrerTotals = new Map<string, number>();
        for (const row of [...viewReferrersRaw, ...clickReferrersRaw]) {
            const label = normalizeReferrerSource(row._id);
            referrerTotals.set(label, (referrerTotals.get(label) ?? 0) + row.count);
        }
        const referrers = Array.from(referrerTotals.entries())
            .map(([source, count]) => ({ source, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 6);

        const deviceTotals = new Map<string, number>();
        for (const row of [...viewDevicesRaw, ...clickDevicesRaw]) {
            const device = (row._id || "unknown").toLowerCase();
            deviceTotals.set(device, (deviceTotals.get(device) ?? 0) + row.count);
        }
        const devices = Array.from(deviceTotals.entries())
            .map(([device, count]) => ({ device, count }))
            .sort((a, b) => b.count - a.count);

        const viewMap = new Map(viewSeries.map((v) => [v._id, v.count]));
        const clickMap = new Map(clickSeries.map((c) => [c._id, c.count]));
        const timeseries: Array<{ date: string; views: number; clicks: number }> = [];
        let views14d = 0;
        let clicks14d = 0;

        for (let i = 13; i >= 0; i--) {
            const d = new Date(Date.now() - i * 86400_000).toISOString().slice(0, 10);
            const views = viewMap.get(d) ?? 0;
            const clicks = clickMap.get(d) ?? 0;
            views14d += views;
            clicks14d += clicks;
            timeseries.push({ date: d, views, clicks });
        }

        const totalClicks = links.reduce((sum, l) => sum + (l.clickCount ?? 0), 0);
        const activeLinks = links.filter((l) => l.isActive).length;

        return ok(
            {
                user,
                links,
                auditLogs,
                timeseries,
                referrers,
                devices,
                stats: {
                    totalLinks: links.length,
                    activeLinks,
                    totalClicks,
                    views14d,
                    clicks14d,
                },
            },
            "User details fetched successfully"
        );
    } catch (error) {
        return handleError(error);
    }
}

export async function PUT(request: NextRequest, { params }: { params: Params }) {
    try {
        const auth = await requireAuth(request);
        requireRole(auth, ADMIN_ROLES);
        const id = objectIdSchema.parse((await params).id);
        const data = await parseBody(request, adminUpdateUserSchema);
        await connectDB();

        const existing = await UserModel.findById(id).select("-password");
        if (!existing || existing.deletedAt) {
            throw notFound("User not found", "NOT_FOUND");
        }

        const before = {
            name: existing.name,
            bio: existing.bio,
            emailVerified: existing.emailVerified,
            limitOverrides: existing.limitOverrides,
        };

        const $set: Record<string, unknown> = {};
        if (data.name !== undefined) $set.name = data.name;
        if (data.bio !== undefined) $set.bio = data.bio;
        if (data.emailVerified !== undefined) {
            $set.emailVerified = data.emailVerified;
            $set.emailVerifiedAt = data.emailVerified ? existing.emailVerifiedAt ?? new Date() : undefined;
        }
        if (data.limitOverrides) {
            for (const [key, val] of Object.entries(data.limitOverrides)) {
                $set[`limitOverrides.${key}`] = val === null ? undefined : val;
            }
        }

        const updated = await UserModel.findByIdAndUpdate(id, { $set }, { new: true, runValidators: true }).select(
            "-password"
        );

        await writeAuditLog({
            auth,
            request,
            action: "user.update",
            targetType: "user",
            targetId: id,
            before,
            after: data,
        });

        return ok(updated, "User updated successfully");
    } catch (error) {
        return handleError(error);
    }
}

export async function DELETE(request: NextRequest, { params }: { params: Params }) {
    try {
        const auth = await requireAuth(request);
        requireRole(auth, ADMIN_ROLES);
        const id = objectIdSchema.parse((await params).id);
        if (id === auth.userId) {
            throw forbidden("You cannot delete your own admin account here", "CANNOT_DELETE_SELF");
        }

        await connectDB();
        const now = new Date();
        const deleted = await UserModel.findOneAndUpdate(
            { _id: id, deletedAt: { $exists: false } },
            { $set: { deletedAt: now } },
            { new: true }
        );
        if (!deleted) {
            throw notFound("User not found", "NOT_FOUND");
        }

        await RefreshTokenModel.updateMany(
            { userId: id, revokedAt: { $exists: false } },
            { $set: { revokedAt: now } }
        );

        await writeAuditLog({
            auth,
            request,
            action: "user.delete",
            targetType: "user",
            targetId: id,
            before: { username: deleted.username, email: deleted.email },
            after: { deletedAt: now },
        });

        return ok(null, "User deleted successfully");
    } catch (error) {
        return handleError(error);
    }
}
