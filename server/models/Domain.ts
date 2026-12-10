import { Schema } from "mongoose";
import { DOMAIN_STATUSES } from "@/constants/enums";
import { defineModel } from "@/server/models/helpers";

const DomainSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    hostname: { type: String, required: true, unique: true, lowercase: true, trim: true },
    status: { type: String, enum: DOMAIN_STATUSES, default: "pending" },
    verificationToken: { type: String, required: true },
    verifiedAt: { type: Date },
    lastCheckedAt: { type: Date },
    error: { type: String },
}, { timestamps: true });

export default defineModel("Domain", DomainSchema);
