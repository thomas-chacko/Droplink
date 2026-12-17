import { Schema } from "mongoose";
import { BACKGROUND_EFFECT_KEYS, BUTTON_STYLE_KEYS } from "@/lib/theme-presets";
import { defineModel } from "@/server/models/helpers";

const SavedThemeConfigSchema = new Schema(
    {
        bgColor: { type: String, default: "#2563eb" },
        textColor: { type: String, default: "#ffffff" },
        bgStyle: {
            type: String,
            default: "gradient",
            enum: ["light", "dark", "gradient", "image"],
        },
        buttonStyle: {
            type: String,
            default: "rounded",
            enum: BUTTON_STYLE_KEYS,
        },
        backgroundEffect: {
            type: String,
            default: "none",
            enum: BACKGROUND_EFFECT_KEYS,
        },
        fontFamily: { type: String, default: "Inter, system-ui, sans-serif" },
        gradient: { type: String, default: "" },
        backgroundImage: { type: String, default: "" },
        backgroundOverlay: { type: Number, default: 45, min: 0, max: 90 },
        backgroundBlur: { type: Number, default: 0, min: 0, max: 20 },
    },
    { _id: false }
);

const SavedThemeTemplateSchema = new Schema(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 40,
        },
        config: {
            type: SavedThemeConfigSchema,
            required: true,
        },
    },
    { timestamps: true }
);

SavedThemeTemplateSchema.index({ userId: 1, createdAt: -1 });

export default defineModel("SavedThemeTemplate", SavedThemeTemplateSchema);
