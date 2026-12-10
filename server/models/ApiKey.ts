import { Schema } from "mongoose";
import { defineModel } from "@/server/models/helpers";

// The plain key is shown once at creation; only its hash and a display prefix are stored.
const ApiKeySchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 60 },
    keyHash: { type: String, required: true, unique: true },
    prefix: { type: String, required: true },
    scopes: { type: [String], default: ["read"] },
    lastUsedAt: { type: Date },
    expiresAt: { type: Date },
    revokedAt: { type: Date },
}, { timestamps: true });

export default defineModel("ApiKey", ApiKeySchema);
