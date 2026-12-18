import mongoose from "mongoose";
import { Schema } from "mongoose";
import { Link } from "@/types/link";
import { LINK_TYPES } from "@/constants/enums";

const LinksSchema = new Schema<Link>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },
        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100
        },
        url: {
            type: String,
            // headers are label-only
            required: [function (this: Link) { return this.type !== "header"; }, "URL is required"],
            trim: true,
            maxlength: 2048
        },
        description: {
            type: String,
            trim: true,
            maxlength: 255
        },
        icon: {
            type: String,
            trim: true,
            maxlength: 255
        },
        order: {
            type: Number,
            default: 0,
            index: true
        },
        isActive: {
            type: Boolean,
            default: true,
            index: true
        },
        type: {
            type: String,
            enum: LINK_TYPES,
            default: "link"
        },
        thumbnail: {
            type: String,
            trim: true,
            maxlength: 2048
        },
        clickCount: {
            type: Number,
            default: 0,
            min: 0
        },
        scheduledStart: {
            type: Date
        },
        scheduledEnd: {
            type: Date
        },
        isArchived: {
            type: Boolean,
            default: false
        },
        isFlagged: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

LinksSchema.index({ userId: 1, order: 1 });

LinksSchema.index({ userId: 1, isActive: 1 });

LinksSchema.index({ isFlagged: 1, createdAt: -1 });

if (process.env.NODE_ENV !== "production" && mongoose.models.Link) {
    const typeEnum = (
        mongoose.models.Link.schema.path("type") as { options?: { enum?: readonly string[] } } | undefined
    )?.options?.enum;
    const missingType = LINK_TYPES.some((t) => !typeEnum?.includes(t));
    if (missingType) {
        mongoose.deleteModel("Link");
    }
}

const LinkModel =
    mongoose.models.Link ||
    mongoose.model<Link>("Link", LinksSchema);

export default LinkModel;
