import { NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/auth/session";

// Needs no auth: logging out with an expired or missing cookie must still succeed.
export async function POST() {
    const response = NextResponse.json({ success: true, message: "Logged out" });
    return clearSessionCookie(response);
}
