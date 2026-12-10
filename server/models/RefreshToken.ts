import { Schema } from "mongoose";
import { defineModel } from "@/server/models/helpers";

// Only the hash is stored. `familyId` groups a rotation chain so reuse of an old token can revoke the family.
const RefreshTokenSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    tokenHash: { type: String, required: true, unique: true },
    familyId: { type: String, required: true, index: true },
    userAgent: { type: String },
    ip: { type: String },
    expiresAt: { type: Date, required: true, expires: 0 }, // TTL: removed at expiresAt
    revokedAt: { type: Date },
    replacedByHash: { type: String },
}, { timestamps: true });

export default defineModel("RefreshToken", RefreshTokenSchema);
