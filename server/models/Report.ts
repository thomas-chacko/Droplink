import { Schema } from "mongoose";
import { REPORT_REASONS, REPORT_STATUSES, REPORT_TARGETS } from "@/constants/enums";
import { defineModel } from "@/server/models/helpers";

const ReportSchema = new Schema({
    targetType: { type: String, enum: REPORT_TARGETS, required: true },
    targetUserId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    targetLinkId: { type: Schema.Types.ObjectId, ref: "Link" },
    reporterHash: { type: String }, // hashed IP; reports may be anonymous
    reporterEmail: { type: String, lowercase: true, trim: true },
    reason: { type: String, enum: REPORT_REASONS, required: true },
    details: { type: String, maxlength: 1000 },
    status: { type: String, enum: REPORT_STATUSES, default: "open" },
    resolvedBy: { type: Schema.Types.ObjectId, ref: "User" },
    resolvedAt: { type: Date },
    resolutionNote: { type: String, maxlength: 1000 },
}, { timestamps: true });

ReportSchema.index({ status: 1, createdAt: -1 });

export default defineModel("Report", ReportSchema);
