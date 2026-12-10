import { Schema } from "mongoose";
import { INVOICE_STATUSES } from "@/constants/enums";
import { defineModel } from "@/server/models/helpers";

const InvoiceItemSchema = new Schema({
    description: { type: String, required: true },
    quantity: { type: Number, default: 1, min: 1 },
    unitAmount: { type: Number, required: true, min: 0 },
    amount: { type: Number, required: true, min: 0 },
}, { _id: false });

// Amounts are stored in minor units (cents / paise).
const InvoiceSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    subscriptionId: { type: Schema.Types.ObjectId, ref: "Subscription" },
    paymentId: { type: Schema.Types.ObjectId, ref: "Payment" },
    number: { type: String, required: true, unique: true },
    items: { type: [InvoiceItemSchema], default: [] },
    currency: { type: String, required: true, uppercase: true, trim: true },
    subtotal: { type: Number, default: 0, min: 0 },
    tax: { type: Number, default: 0, min: 0 },
    total: { type: Number, default: 0, min: 0 },
    status: { type: String, enum: INVOICE_STATUSES, default: "draft" },
    pdfUrl: { type: String },
    issuedAt: { type: Date },
    paidAt: { type: Date },
}, { timestamps: true });

InvoiceSchema.index({ userId: 1, createdAt: -1 });

export default defineModel("Invoice", InvoiceSchema);
