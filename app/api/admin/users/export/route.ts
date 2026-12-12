import { NextRequest, NextResponse } from "next/server";
import { ADMIN_ROLES } from "@/constants/enums";
import { requireAuth, requireRole } from "@/lib/auth/guards";
import { handleError } from "@/lib/errors";
import connectDB from "@/server/db/connection";
import UserModel from "@/server/models/User";

function csvCell(value: unknown): string {
    const str = value === undefined || value === null ? "" : String(value);
    return `"${str.replace(/"/g, '""')}"`;
}

export async function GET(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        requireRole(auth, ADMIN_ROLES);
        await connectDB();

        const users = await UserModel.find({ deletedAt: { $exists: false } })
            .sort({ createdAt: -1 })
            .limit(10000)
            .select("username email name role status plan emailVerified loginCount createdAt")
            .lean() as unknown as Array<{
                _id: unknown;
                username: string;
                email: string;
                name?: string;
                role: string;
                status: string;
                plan: string;
                emailVerified: boolean;
                loginCount: number;
                createdAt?: Date;
            }>;

        const header = ["id", "username", "email", "name", "role", "status", "plan", "emailVerified", "loginCount", "createdAt"];
        const rows = users.map((u) =>
            [
                csvCell(u._id),
                csvCell(u.username),
                csvCell(u.email),
                csvCell(u.name),
                csvCell(u.role),
                csvCell(u.status),
                csvCell(u.plan),
                csvCell(u.emailVerified),
                csvCell(u.loginCount ?? 0),
                csvCell(u.createdAt ? new Date(u.createdAt).toISOString() : ""),
            ].join(",")
        );

        const csv = [header.join(","), ...rows].join("\n");
        return new NextResponse(csv, {
            status: 200,
            headers: {
                "Content-Type": "text/csv; charset=utf-8",
                "Content-Disposition": `attachment; filename="droplink-users-${new Date().toISOString().slice(0, 10)}.csv"`,
            },
        });
    } catch (error) {
        return handleError(error);
    }
}
