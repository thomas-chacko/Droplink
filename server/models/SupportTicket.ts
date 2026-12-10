import { Schema } from "mongoose";
import { TICKET_PRIORITIES, TICKET_STATUSES } from "@/constants/enums";
import { defineModel } from "@/server/models/helpers";

const ReplySchema = new Schema({
    authorType: { type: String, enum: ["user", "admin"], required: true },
    authorId: { type: Schema.Types.ObjectId, ref: "User" },
    message: { type: String, required: true, maxlength: 5000 },
    createdAt: { type: Date, default: Date.now },
}, { _id: true });

const SupportTicketSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: "User", index: true }, // unset for anonymous contact-form tickets
    email: { type: String, required: true, lowercase: true, trim: true },
    name: { type: String, trim: true },
    subject: { type: String, required: true, trim: true, maxlength: 200 },
    message: { type: String, required: true, maxlength: 5000 },
    status: { type: String, enum: TICKET_STATUSES, default: "open" },
    priority: { type: String, enum: TICKET_PRIORITIES, default: "normal" },
    assignedTo: { type: Schema.Types.ObjectId, ref: "User" },
    replies: { type: [ReplySchema], default: [] },
    lastReplyAt: { type: Date },
}, { timestamps: true });

SupportTicketSchema.index({ status: 1, priority: -1, createdAt: -1 });

export default defineModel("SupportTicket", SupportTicketSchema);
