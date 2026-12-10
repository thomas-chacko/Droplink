import { Schema } from "mongoose";
import { defineModel } from "@/server/models/helpers";

// Fixed-window counter. key looks like `login:<ip>` or `forgot:<email>`.
const RateLimitSchema = new Schema({
    key: { type: String, required: true, unique: true },
    count: { type: Number, default: 0 },
    expiresAt: { type: Date, required: true, expires: 0 }, // TTL: window end
}, { versionKey: false });

export default defineModel("RateLimit", RateLimitSchema);
