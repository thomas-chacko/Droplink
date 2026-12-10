import { Schema } from "mongoose";
import { COUPON_TYPES } from "@/constants/enums";
import { defineModel } from "@/server/models/helpers";

const CouponSchema = new Schema({
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    type: { type: String, enum: COUPON_TYPES, required: true },
    // percent: 1-100; fixed: minor units in `currency`
    value: { type: Number, required: true, min: 0 },
    currency: { type: String, uppercase: true, trim: true },
    maxRedemptions: { type: Number, min: 1 }, // unset = unlimited
    redeemedCount: { type: Number, default: 0, min: 0 },
    validFrom: { type: Date },
    validTo: { type: Date },
    applicablePlans: { type: [String], default: [] }, // empty = all plans
    isActive: { type: Boolean, default: true },
    providerCouponIds: {
        stripe: { type: String },
        razorpay: { type: String },
    },
}, { timestamps: true });

export default defineModel("Coupon", CouponSchema);
