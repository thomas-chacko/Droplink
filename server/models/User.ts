import mongoose, { Schema } from "mongoose";
import { Settings, Theme, User } from "@/types/user";
import { PLAN_KEYS, USER_ROLES, USER_STATUSES } from "@/constants/enums";
import { BACKGROUND_EFFECT_KEYS, BUTTON_STYLE_KEYS } from "@/lib/theme-presets";
import { planLimitFields } from "@/server/models/helpers";

const ThemeSchema = new Schema<Theme>({
    bgColor: {
        type: String,
        required: false
    },
    textColor: {
        type: String,
        required: false
    },
    bgStyle: {
        type: String,
        required: false,
        default: "light",
        enum: ["light", "dark", "gradient", "image"]
    },
    buttonStyle: {
        type: String,
        required: false,
        default: "rounded",
        enum: BUTTON_STYLE_KEYS
    },
    backgroundEffect: {
        type: String,
        required: false,
        default: "none",
        enum: BACKGROUND_EFFECT_KEYS
    },
    fontFamily: {
        type: String,
        required: false
    },
    backgroundImage: {
        type: String,
        required: false
    },
    backgroundOverlay: {
        type: Number,
        required: false,
        default: 45,
        min: 0,
        max: 90
    },
    backgroundBlur: {
        type: Number,
        required: false,
        default: 0,
        min: 0,
        max: 20
    },
    gradient: {
        type: String,
        required: false
    }
},
    {
        _id: false
    }
)

const SettingsSchema = new Schema<Settings>({
    isPublic: {
        type: Boolean,
        default: true,
    },
    hideBranding: {
        type: Boolean,
        default: false,
    },
    weeklyDigest: {
        type: Boolean,
        default: true,
    },
    seoTitle: {
        type: String,
        trim: true,
        maxlength: 70,
    },
    seoDescription: {
        type: String,
        trim: true,
        maxlength: 160,
    },
    ogImage: {
        type: String,
    }
},
    {
        _id: false
    })

// Per-user overrides of the plan limits (set by admin); only provided fields override.
const LimitOverridesSchema = new Schema(planLimitFields(false), { _id: false })

const UsersSchema = new Schema<User>({
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
        minlength: 3,
        maxlength: 30
    },
    name: {
        type: String,
        required: false,
        trim: true,
        minlength: 3,
        maxlength: 30
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    password: {
        type: String,
        required: false,
        minlength: 6
    },
    googleId: {
        type: String,
        unique: true,
        sparse: true
    },
    avatar: {
        type: String,
        required: false
    },
    coverImage: {
        type: String,
        required: false
    },
    bio: {
        type: String,
        required: false
    },
    location: {
        type: String,
        required: false
    },
    theme: {
        type: ThemeSchema,
        required: false
    },
    socialLinks: {
        type: Map,
        of: String,
        required: false
    },
    settings: {
        type: SettingsSchema,
        default: () => ({})
    },

    role: {
        type: String,
        enum: USER_ROLES,
        default: "user",
        index: true
    },
    status: {
        type: String,
        enum: USER_STATUSES,
        default: "active",
        index: true
    },
    emailVerified: {
        type: Boolean,
        default: false
    },
    emailVerifiedAt: {
        type: Date
    },
    verifiedBadge: {
        type: Boolean,
        default: false
    },

    plan: {
        type: String,
        enum: PLAN_KEYS,
        default: "free",
        index: true
    },
    planExpiresAt: {
        type: Date
    },
    trialEndsAt: {
        type: Date
    },
    limitOverrides: {
        type: LimitOverridesSchema
    },

    lastLoginAt: {
        type: Date
    },
    loginCount: {
        type: Number,
        default: 0
    },
    deletedAt: {
        type: Date
    }
},
    {
        timestamps: true,
        toJSON: { virtuals: true }
    }
)

// Replaces the old stored `isPremium` flag; plan is the single source of truth.
UsersSchema.virtual("isPremium").get(function () {
    return this.plan !== "free";
});

// username and email are already unique via the field definitions
UsersSchema.index({ createdAt: -1 });

if (process.env.NODE_ENV !== 'production' && mongoose.models.User) {
    const existingSchema = mongoose.models.User.schema;
    const bgStyleEnum = (
        existingSchema.path('theme.bgStyle') as { options?: { enum?: string[] } } | undefined
    )?.options?.enum;
    const buttonStyleEnum = (
        existingSchema.path('theme.buttonStyle') as { options?: { enum?: string[] } } | undefined
    )?.options?.enum;
    const bgEffectEnum = (
        existingSchema.path('theme.backgroundEffect') as { options?: { enum?: string[] } } | undefined
    )?.options?.enum;

    const missingBgStyle = !bgStyleEnum?.includes('image');
    const missingButtonStyle = BUTTON_STYLE_KEYS.some((k) => !buttonStyleEnum?.includes(k));
    const missingBgEffect = BACKGROUND_EFFECT_KEYS.some((k) => !bgEffectEnum?.includes(k));
    const missingVerifiedBadge = !existingSchema.path('verifiedBadge');

    if (missingBgStyle || missingButtonStyle || missingBgEffect || missingVerifiedBadge) {
        mongoose.deleteModel('User');
    }
}

const UserModel = mongoose.models.User ?
    mongoose.model<User>('User') :
    mongoose.model<User>('User', UsersSchema);

export default UserModel;