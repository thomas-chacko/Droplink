import { NextRequest } from "next/server";
import type { UploadApiResponse } from "cloudinary";
import cloudinary from "@/lib/cloudinary";
import { requireAuth } from "@/lib/auth/guards";
import { badRequest, handleError } from "@/lib/errors";
import { ok } from "@/lib/response";

const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const MAX_FILE_BYTES = 5 * 1024 * 1024;

export async function POST(request: NextRequest) {
    try {
        await requireAuth(request);

        const formData = await request.formData();
        const file = formData.get("file");

        if (!(file instanceof File)) {
            throw badRequest("File is required", "FILE_REQUIRED");
        }
        if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
            throw badRequest("Only JPG, PNG, WEBP, or GIF images are allowed", "INVALID_FILE_TYPE");
        }
        if (file.size > MAX_FILE_BYTES) {
            throw badRequest("Image must be 5 MB or smaller", "FILE_TOO_LARGE");
        }

        const buffer = Buffer.from(await file.arrayBuffer());

        const result = await new Promise<UploadApiResponse>((resolve, reject) => {
            cloudinary.uploader.upload_stream(
                { folder: "drop-link", resource_type: "image" },
                (error, uploaded) => {
                    if (error || !uploaded) reject(error ?? new Error("Upload failed"));
                    else resolve(uploaded);
                }
            ).end(buffer);
        });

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
