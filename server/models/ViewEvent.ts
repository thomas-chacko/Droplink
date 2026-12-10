import { Schema } from "mongoose";
import { defineModel } from "@/server/models/helpers";

const RETENTION_SECONDS = 400 * 24 * 60 * 60; // longest plan retention (365d) plus buffer

const ViewEventSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    visitorHash: { type: String }, // salted, daily-rotating hash; never the raw IP
    referrer: { type: String },
    country: { type: String, uppercase: true, maxlength: 2 },
    device: { type: String },
    browser: { type: String },
    os: { type: String },
    createdAt: { type: Date, default: Date.now, expires: RETENTION_SECONDS },
}, { versionKey: false });

ViewEventSchema.index({ userId: 1, createdAt: -1 });

export default defineModel("ViewEvent", ViewEventSchema);
