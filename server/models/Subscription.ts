import { Schema } from "mongoose";
import { BILLING_INTERVALS, PAYMENT_PROVIDERS, PLAN_KEYS, SUBSCRIPTION_STATUSES } from "@/constants/enums";
import { defineModel } from "@/server/models/helpers";

const SubscriptionSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    planKey: { type: String, enum: PLAN_KEYS, required: true },
    provider: { type: String, enum: PAYMENT_PROVIDERS, required: true },
    providerCustomerId: { type: String },
    providerSubscriptionId: { type: String, unique: true, sparse: true },
    status: { type: String, enum: SUBSCRIPTION_STATUSES, required: true, default: "active" },
    interval: { type: String, enum: BILLING_INTERVALS, default: "month" },
    currency: { type: String, uppercase: true, trim: true },
    currentPeriodStart: { type: Date },
    currentPeriodEnd: { type: Date },
    cancelAtPeriodEnd: { type: Boolean, default: false },
    canceledAt: { type: Date },
    trialEnd: { type: Date },
    grantedBy: { type: Schema.Types.ObjectId, ref: "User" }, // set for provider "manual"
}, { timestamps: true });

SubscriptionSchema.index({ userId: 1, status: 1 });
SubscriptionSchema.index({ status: 1, currentPeriodEnd: 1 }); // expiry cron

export default defineModel("Subscription", SubscriptionSchema);
