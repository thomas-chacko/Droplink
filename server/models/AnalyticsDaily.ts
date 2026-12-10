import { Schema } from "mongoose";
import { defineModel } from "@/server/models/helpers";

// Breakdowns are arrays (not Maps) because referrer hosts contain dots, which Mongo map keys reject.
const AnalyticsDailySchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    date: { type: Date, required: true }, // start of day, UTC
    views: { type: Number, default: 0 },
    uniqueVisitors: { type: Number, default: 0 },
    clicks: { type: Number, default: 0 },
    byLink: { type: [new Schema({ linkId: Schema.Types.ObjectId, clicks: Number }, { _id: false })], default: [] },
    byCountry: { type: [new Schema({ country: String, views: Number }, { _id: false })], default: [] },
    byReferrer: { type: [new Schema({ source: String, views: Number }, { _id: false })], default: [] },
}, { timestamps: true });

AnalyticsDailySchema.index({ userId: 1, date: 1 }, { unique: true });

export default defineModel("AnalyticsDaily", AnalyticsDailySchema);
