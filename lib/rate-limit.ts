import { AppError } from "@/lib/errors";
import connectDB from "@/server/db/connection";
import RateLimitModel from "@/server/models/RateLimit";

export interface RateLimitOptions {
    key: string;
    limit: number;
    windowSeconds: number;
}

export interface RateLimitResult {
    allowed: boolean;
    count: number;
    remaining: number;
    resetAt: Date;
}

export function getClientIp(request: Request): string {
    const forwarded = request.headers.get("x-forwarded-for");
    if (forwarded) {
        const first = forwarded.split(",")[0]?.trim();
        if (first) return first;
    }
    const realIp = request.headers.get("x-real-ip")?.trim();
    if (realIp) return realIp;
    return "unknown";
}

/**
 * Atomically increments a fixed-window counter in MongoDB.
 * Resets the window if the document has passed `expiresAt` but MongoDB's TTL monitor hasn't swept it yet.
 */
export async function checkRateLimit({ key, limit, windowSeconds }: RateLimitOptions): Promise<RateLimitResult> {
    await connectDB();

    const now = new Date();
    const nextExpiry = new Date(now.getTime() + windowSeconds * 1000);

    const doc = await RateLimitModel.findOneAndUpdate(
        { key },
        [
            {
                $set: {
                    count: {
                        $cond: [
                            { $or: [{ $eq: [{ $type: "$expiresAt" }, "missing"] }, { $lte: ["$expiresAt", now] }] },
                            1,
                            { $add: ["$count", 1] },
                        ],
                    },
                    expiresAt: {
                        $cond: [
                            { $or: [{ $eq: [{ $type: "$expiresAt" }, "missing"] }, { $lte: ["$expiresAt", now] }] },
                            nextExpiry,
                            "$expiresAt",
                        ],
                    },
                },
            },
        ],
        { upsert: true, new: true }
    );

    const count = doc?.count ?? 1;
    const resetAt = doc?.expiresAt ?? nextExpiry;

    return {
        allowed: count <= limit,
        count,
        remaining: Math.max(limit - count, 0),
        resetAt,
    };
}

export async function enforceRateLimit(options: RateLimitOptions, message = "Too many requests. Please try again later."): Promise<RateLimitResult> {
    const result = await checkRateLimit(options);
    if (!result.allowed) {
        throw new AppError(message, 429, "RATE_LIMITED");
    }
    return result;
}
