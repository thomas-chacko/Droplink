import { NextRequest } from "next/server";
import { handleError } from "@/lib/errors";
import { getPlansForRequest } from "@/lib/plans";
import { ok } from "@/lib/response";

export async function GET(request: NextRequest) {
    try {
        const result = await getPlansForRequest(request);
        return ok(result, "Plans fetched successfully");
    } catch (error) {
        return handleError(error);
    }
}
