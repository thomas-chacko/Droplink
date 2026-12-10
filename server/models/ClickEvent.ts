import { Schema } from "mongoose";
import { defineModel } from "@/server/models/helpers";

const RETENTION_SECONDS = 400 * 24 * 60 * 60;

const ClickEventSchema = new Schema({
    linkId: { type: Schema.Types.ObjectId, ref: "Link", required: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    visitorHash: { type: String },
    referrer: { type: String },
    country: { type: String, uppercase: true, maxlength: 2 },
    device: { type: String },
    createdAt: { type: Date, default: Date.now, expires: RETENTION_SECONDS },
}, { versionKey: false });

ClickEventSchema.index({ linkId: 1, createdAt: -1 });
ClickEventSchema.index({ userId: 1, createdAt: -1 });

export default defineModel("ClickEvent", ClickEventSchema);
