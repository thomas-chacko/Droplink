import { Schema } from "mongoose";
import { TEAM_MEMBER_STATUSES, TEAM_ROLES } from "@/constants/enums";
import { defineModel } from "@/server/models/helpers";

// Doubles as the invitation record: `userId` is filled once the invitee accepts.
const TeamMemberSchema = new Schema({
    teamId: { type: Schema.Types.ObjectId, ref: "Team", required: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", index: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    role: { type: String, enum: TEAM_ROLES, default: "viewer" },
    status: { type: String, enum: TEAM_MEMBER_STATUSES, default: "invited" },
    inviteTokenHash: { type: String },
    invitedBy: { type: Schema.Types.ObjectId, ref: "User" },
    joinedAt: { type: Date },
}, { timestamps: true });

TeamMemberSchema.index({ teamId: 1, email: 1 }, { unique: true });

export default defineModel("TeamMember", TeamMemberSchema);
