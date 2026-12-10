import { Schema } from "mongoose";
import { defineModel } from "@/server/models/helpers";

// Admin-managed template library (not the per-user `User.theme`).
const ThemeConfigSchema = new Schema({
    bgColor: { type: String },
    textColor: { type: String },
    bgStyle: { type: String, enum: ["light", "dark", "gradient"], default: "light" },
    buttonStyle: { type: String, enum: ["rounded", "square", "outline"], default: "rounded" },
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
