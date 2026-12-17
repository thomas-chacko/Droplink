import { Schema } from "mongoose";
import { BUTTON_STYLE_KEYS } from "@/lib/theme-presets";
import { defineModel } from "@/server/models/helpers";

// Admin-managed template library (not the per-user `User.theme`).
const ThemeConfigSchema = new Schema({
    bgColor: { type: String },
    textColor: { type: String },
    bgStyle: { type: String, enum: ["light", "dark", "gradient", "image"], default: "light" },
    buttonStyle: { type: String, enum: [...BUTTON_STYLE_KEYS], default: "rounded" },
    fontFamily: { type: String },
    backgroundImage: { type: String },
    gradient: { type: String },
}, { _id: false });

const ThemeSchema = new Schema({
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    previewImage: { type: String },
    config: { type: ThemeConfigSchema, default: () => ({}) },
    isPremium: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
}, { timestamps: true });

export default defineModel("Theme", ThemeSchema);
