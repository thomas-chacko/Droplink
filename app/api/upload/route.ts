import { NextRequest } from "next/server";
import type { UploadApiResponse } from "cloudinary";
import cloudinary from "@/lib/cloudinary";
import { requireAuth } from "@/lib/auth/guards";
import { badRequest, handleError } from "@/lib/errors";
import { enforceRateLimit } from "@/lib/rate-limit";
import { ok } from "@/lib/response";

const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const MAX_FILE_BYTES = 5 * 1024 * 1024;

function extractOwnedPublicId(rawUrl: string, userFolder: string): string | null {
    try {
        const parsed = new URL(rawUrl);
        if (!parsed.hostname.endsWith("cloudinary.com")) return null;
        const marker = "/upload/";
        const idx = parsed.pathname.indexOf(marker);
        if (idx === -1) return null;
        let rest = parsed.pathname.slice(idx + marker.length);
        rest = rest.replace(/^v\d+\//, "");
        const dotIdx = rest.lastIndexOf(".");
        const publicId = dotIdx !== -1 ? rest.slice(0, dotIdx) : rest;
        return publicId.startsWith(`${userFolder}/`) ? publicId : null;
    } catch {
        return null;
    }
}

export async function POST(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        await enforceRateLimit(
            { key: `upload:${auth.userId}`, limit: 10, windowSeconds: 60 },
            "Too many uploads. Please wait a minute."
        );

        const formData = await request.formData();
        const file = formData.get("file");
        const oldUrl = formData.get("oldUrl");

        if (!(file instanceof File)) {
            throw badRequest("File is required", "FILE_REQUIRED");
        }
        if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
            throw badRequest("Only JPG, PNG, WEBP, or GIF images are allowed", "INVALID_FILE_TYPE");
        }
        if (file.size > MAX_FILE_BYTES) {
            throw badRequest("Image must be 5 MB or smaller", "FILE_TOO_LARGE");
        }

        const userFolder = `drop-link/${auth.userId}`;
        const buffer = Buffer.from(await file.arrayBuffer());

        const result = await new Promise<UploadApiResponse>((resolve, reject) => {
            cloudinary.uploader.upload_stream(
                { folder: userFolder, resource_type: "image" },
                (error, uploaded) => {
                    if (error || !uploaded) reject(error ?? new Error("Upload failed"));
                    else resolve(uploaded);
                }
            ).end(buffer);
        });

        if (typeof oldUrl === "string" && oldUrl) {
            const oldPublicId = extractOwnedPublicId(oldUrl, userFolder);
            if (oldPublicId && oldPublicId !== result.public_id) {
                cloudinary.uploader
                    .destroy(oldPublicId, { resource_type: "image" })
                    .catch((err) => console.error("Failed to delete replaced Cloudinary asset:", err));
            }
        }

        return ok(
            {
                public_id: result.public_id,
                secure_url: result.secure_url,
                format: result.format,
                resource_type: result.resource_type,
            },
            "File uploaded successfully"
        );
    } catch (error) {
        return handleError(error);
    }
}
