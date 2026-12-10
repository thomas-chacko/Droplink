import { Schema } from "mongoose";
import { defineModel } from "@/server/models/helpers";

const TeamSchema = new Schema({
    name: { type: String, required: true, trim: true, maxlength: 80 },
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
}, { timestamps: true });

export default defineModel("Team", TeamSchema);
