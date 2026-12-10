import { Schema } from "mongoose";
import { ANNOUNCEMENT_AUDIENCES, ANNOUNCEMENT_TYPES } from "@/constants/enums";
import { defineModel } from "@/server/models/helpers";

const AnnouncementSchema = new Schema({
    title: { type: String, required: true, trim: true, maxlength: 120 },
    body: { type: String, required: true, maxlength: 1000 },
    type: { type: String, enum: ANNOUNCEMENT_TYPES, default: "info" },
    audience: { type: String, enum: ANNOUNCEMENT_AUDIENCES, default: "all" },
    isActive: { type: Boolean, default: true },
    startsAt: { type: Date },
    endsAt: { type: Date },
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
}, { timestamps: true });

AnnouncementSchema.index({ isActive: 1, startsAt: 1, endsAt: 1 });

export default defineModel("Announcement", AnnouncementSchema);
