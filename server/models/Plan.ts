import { Schema } from "mongoose";
import { PLAN_KEYS } from "@/constants/enums";
import { defineModel, planLimitFields } from "@/server/models/helpers";

// Amounts are stored in minor units (cents / paise): 900 = $9.00.
const PriceSchema = new Schema({
    currency: { type: String, required: true, uppercase: true, trim: true, minlength: 3, maxlength: 3 },
    monthly: { type: Number, required: true, min: 0 },
    yearly: { type: Number, required: true, min: 0 },
    // ISO country codes, group codes (e.g. "EU") or "default" for the fallback price
    regions: { type: [String], default: [] },
}, { _id: false });

const PlanSchema = new Schema({
    key: { type: String, enum: PLAN_KEYS, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    features: { type: [String], default: [] },
    limits: { type: new Schema(planLimitFields(true), { _id: false }), default: () => ({}) },
    prices: { type: [PriceSchema], default: [] },
    // e.g. { stripe: { USD: "price_..." }, razorpay: { INR: "plan_..." } }
    providerPlanIds: {
        stripe: { type: Map, of: String },
        razorpay: { type: Map, of: String },
    },
    trialDays: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
}, { timestamps: true });

export default defineModel("Plan", PlanSchema);
