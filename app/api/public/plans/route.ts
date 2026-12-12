import { NextRequest } from "next/server";
import { handleError } from "@/lib/errors";
import { getPlansForRequest } from "@/lib/plans";
import { ok } from "@/lib/response";

export async function GET(request: NextRequest) {
    try {
        const result = await getPlansForRequest(request);
        const response = ok(result, "Plans fetched successfully");
        response.headers.set("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");
        response.headers.set("Vary", "x-vercel-ip-country, cf-ipcountry");
        return response;
    } catch (error) {
        return handleError(error);
    }
}
