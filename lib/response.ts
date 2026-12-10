import { NextResponse } from "next/server";

type Meta = Record<string, unknown>;

export function ok<T>(
    data: T,
    message = "Success",
    init: { status?: number; meta?: Meta } = {}
) {
    return NextResponse.json(
        { success: true, message, data, ...(init.meta && { meta: init.meta }) },
        { status: init.status ?? 200 }
    );
}

export function fail(
    message: string,
    status = 400,
    extra: { code?: string; errors?: unknown } = {}
) {
    return NextResponse.json({ success: false, message, ...extra }, { status });
}
