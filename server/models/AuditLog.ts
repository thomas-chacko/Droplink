import { Schema } from "mongoose";
import { USER_ROLES } from "@/constants/enums";
import { defineModel } from "@/server/models/helpers";

// Append-only: written on every admin mutation, never updated.
const AuditLogSchema = new Schema({
    actorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    actorRole: { type: String, enum: USER_ROLES },
    action: { type: String, required: true }, // e.g. "user.suspend", "plan.update"
    targetType: { type: String, required: true },
    targetId: { type: String },
    before: { type: Schema.Types.Mixed },
    after: { type: Schema.Types.Mixed },
    ip: { type: String },
    userAgent: { type: String },
    createdAt: { type: Date, default: Date.now },
}, { versionKey: false });

AuditLogSchema.index({ createdAt: -1 });
AuditLogSchema.index({ actorId: 1, createdAt: -1 });
AuditLogSchema.index({ targetType: 1, targetId: 1 });
AuditLogSchema.index({ action: 1, createdAt: -1 });

export default defineModel("AuditLog", AuditLogSchema);
