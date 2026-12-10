import { NextResponse } from "next/server";

// Removed in 0C: listing every user was a data leak. An admin-only list will return in Phase 4 at /api/admin/users.
export function GET() {
    return NextResponse.json(
        { success: false, message: "This endpoint has been removed" },
        { status: 410 }
    );
}
