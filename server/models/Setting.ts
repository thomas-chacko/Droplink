import { Schema } from "mongoose";
import { defineModel } from "@/server/models/helpers";

// Key/value platform settings, e.g. maintenanceMode, signupsEnabled, reservedUsernames, defaultTrialDays.
const SettingSchema = new Schema({
    key: { type: String, required: true, unique: true, trim: true },
    value: { type: Schema.Types.Mixed },
    updatedBy: { type: Schema.Types.ObjectId, ref: "User" },
}, { timestamps: true });

export default defineModel("Setting", SettingSchema);
