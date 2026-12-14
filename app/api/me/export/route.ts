import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/guards";
import { handleError, notFound } from "@/lib/errors";
import { enforceRateLimit } from "@/lib/rate-limit";
import connectDB from "@/server/db/connection";
import LinkModel from "@/server/models/Link";
import RefreshTokenModel from "@/server/models/RefreshToken";
import SupportTicketModel from "@/server/models/SupportTicket";
import UserModel from "@/server/models/User";

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAuth(request);
    await enforceRateLimit(
      { key: `export:${auth.userId}`, limit: 10, windowSeconds: 3600 },
      "Too many export requests. Please try again later."
    );
    await connectDB();

    const user = await UserModel.findById(auth.userId)
      .select("-password -__v")
      .lean();

    if (!user || user.deletedAt) {
      throw notFound("User not found", "NOT_FOUND");
    }

    const [links, tickets, sessions] = await Promise.all([
      LinkModel.find({ userId: auth.userId })
        .select("title url description icon type thumbnail isActive isArchived order clickCount scheduledStart scheduledEnd createdAt updatedAt")
        .sort({ order: 1, createdAt: -1 })
        .lean(),
      SupportTicketModel.find({ userId: auth.userId })
        .select("subject category status priority messages createdAt updatedAt")
        .sort({ createdAt: -1 })
        .lean(),
      RefreshTokenModel.find({ userId: auth.userId, revokedAt: { $exists: false } })
        .select("userAgent ip expiresAt createdAt")
        .sort({ createdAt: -1 })
        .lean(),
    ]);

    const payload = {
      exportedAt: new Date().toISOString(),
      account: user,
      links,
      supportTickets: tickets,
      activeSessions: sessions,
    };

    const filename = `droplink-export-${user.username || auth.userId}.json`;

    return new NextResponse(JSON.stringify(payload, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    return handleError(error);
  }
}
