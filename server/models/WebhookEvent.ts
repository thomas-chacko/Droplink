import { Schema } from "mongoose";
import { PAYMENT_PROVIDERS, WEBHOOK_STATUSES } from "@/constants/enums";
import { defineModel } from "@/server/models/helpers";

// One row per provider event; the unique index makes webhook handling idempotent.
const WebhookEventSchema = new Schema({
    provider: { type: String, enum: PAYMENT_PROVIDERS, required: true },
    eventId: { type: String, required: true },
    type: { type: String, required: true },
    payload: { type: Schema.Types.Mixed, select: false },
    status: { type: String, enum: WEBHOOK_STATUSES, default: "received" },
    attempts: { type: Number, default: 0 },
    processedAt: { type: Date },
    error: { type: String },
}, { timestamps: true });

WebhookEventSchema.index({ provider: 1, eventId: 1 }, { unique: true });
WebhookEventSchema.index({ status: 1, createdAt: -1 });

export default defineModel("WebhookEvent", WebhookEventSchema);
