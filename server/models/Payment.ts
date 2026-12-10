import { Schema } from "mongoose";
import { PAYMENT_PROVIDERS, PAYMENT_STATUSES } from "@/constants/enums";
import { defineModel } from "@/server/models/helpers";

// Amounts are stored in minor units (cents / paise).
const PaymentSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    subscriptionId: { type: Schema.Types.ObjectId, ref: "Subscription" },
    invoiceId: { type: Schema.Types.ObjectId, ref: "Invoice" },
    provider: { type: String, enum: PAYMENT_PROVIDERS, required: true },
    providerPaymentId: { type: String },
    providerOrderId: { type: String },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, required: true, uppercase: true, trim: true },
    status: { type: String, enum: PAYMENT_STATUSES, default: "pending" },
    method: { type: String },
    refundedAmount: { type: Number, default: 0, min: 0 },
    failureReason: { type: String },
    raw: { type: Schema.Types.Mixed, select: false }, // provider payload for debugging
}, { timestamps: true });

PaymentSchema.index({ userId: 1, createdAt: -1 });
PaymentSchema.index({ status: 1, createdAt: -1 });
PaymentSchema.index(
    { provider: 1, providerPaymentId: 1 },
    { unique: true, partialFilterExpression: { providerPaymentId: { $type: "string" } } }
);

export default defineModel("Payment", PaymentSchema);
