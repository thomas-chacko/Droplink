import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth/guards";
import { badRequest, handleError } from "@/lib/errors";
import { ok } from "@/lib/response";
import { parseBody } from "@/lib/validators/common";
import { themeSchema } from "@/lib/validators/user";
import connectDB from "@/server/db/connection";
import SavedThemeTemplateModel from "@/server/models/SavedThemeTemplate";

const MAX_SAVED_TEMPLATES = 20;

const createTemplateSchema = z.object({
    name: z.string().trim().min(1, "Template name is required").max(40, "Max 40 characters"),
    config: themeSchema,
});

export async function GET(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        await connectDB();

        const templates = await SavedThemeTemplateModel.find({ userId: auth.userId })
            .sort({ createdAt: -1 })
            .limit(MAX_SAVED_TEMPLATES)
            .lean();

        return ok(templates, "Saved templates fetched");
    } catch (error) {
        return handleError(error);
    }
}

export async function POST(request: NextRequest) {
    try {
        const auth = await requireAuth(request);
        const body = await parseBody(request, createTemplateSchema);
        await connectDB();

        const existingCount = await SavedThemeTemplateModel.countDocuments({ userId: auth.userId });
        if (existingCount >= MAX_SAVED_TEMPLATES) {
            throw badRequest(
                `You can save up to ${MAX_SAVED_TEMPLATES} templates. Delete an older one first.`,
                "TEMPLATE_LIMIT_REACHED"
            );
        }

        const created = await SavedThemeTemplateModel.create({
            userId: auth.userId,
            name: body.name,
            config: body.config,
        });

        return ok(created, "Template saved", { status: 201 });
    } catch (error) {
        return handleError(error);
    }
}
