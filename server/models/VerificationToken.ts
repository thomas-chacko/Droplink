import { Schema } from "mongoose";
import { TOKEN_TYPES } from "@/constants/enums";
import { defineModel } from "@/server/models/helpers";

const VerificationTokenSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: { type: String, enum: TOKEN_TYPES, required: true },
    tokenHash: { type: String, required: true, unique: true },
    attempts: { type: Number, default: 0 },
    expiresAt: { type: Date, required: true, expires: 0 }, // TTL: removed at expiresAt
    usedAt: { type: Date },
}, { timestamps: true });

export default defineModel("VerificationToken", VerificationTokenSchema);
