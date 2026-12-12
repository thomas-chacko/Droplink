import { handleError } from "@/lib/errors";
import { ok } from "@/lib/response";
import connectDB from "@/server/db/connection";
import ThemeModel from "@/server/models/Theme";

export async function GET() {
    try {
        await connectDB();
        const themes = await ThemeModel.find({ isActive: true }).sort({ sortOrder: 1, createdAt: 1 });
        return ok(themes, "Themes fetched successfully");
    } catch (error) {
        return handleError(error);
    }
}
