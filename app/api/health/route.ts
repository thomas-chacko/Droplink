import mongoose from "mongoose";
import { NextResponse } from "next/server";
import connectDB from "@/server/db/connection";

export const dynamic = "force-dynamic";

export async function GET() {
  const startedAt = Date.now();
  try {
    await connectDB();
    const db = mongoose.connection.db;
    if (!db) {
      throw new Error("Database handle not initialized");
    }
    await db.admin().ping();

    return NextResponse.json(
      {
        ok: true,
        status: "healthy",
        db: "connected",
        dbLatencyMs: Date.now() - startedAt,
        uptimeSeconds: Math.floor(process.uptime()),
        timestamp: new Date().toISOString(),
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        status: "unhealthy",
        db: "disconnected",
        error: error instanceof Error ? error.message : "Health check failed",
        timestamp: new Date().toISOString(),
      },
      { status: 503 }
    );
  }
}
