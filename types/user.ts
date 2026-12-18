import { PlanKey, UserRole, UserStatus } from "@/constants/enums"
import { PlanLimits } from "@/types/plan"

import type { BackgroundEffectKey, ButtonStyleKey } from "@/lib/theme-presets"

export interface Theme {
    bgColor: string
    textColor: string
    bgStyle: "light" | "dark" | "gradient" | "image"
    buttonStyle: ButtonStyleKey
    backgroundEffect?: BackgroundEffectKey
    fontFamily?: string
    backgroundImage?: string
    backgroundOverlay?: number
    backgroundBlur?: number
    gradient?: string
}

export interface Settings {
    isPublic: boolean
    hideBranding: boolean
    weeklyDigest?: boolean
    seoTitle?: string
    seoDescription?: string
    ogImage?: string
}

export interface User {
    _id: string
    username: string
    name?: string
    theme?: Theme
    email: string
    password?: string
    googleId?: string
    avatar?: string
    coverImage?: string
    bio?: string
    location?: string
    socialLinks?: { [key: string]: string }
    settings?: Settings

    role: UserRole
    status: UserStatus
    emailVerified: boolean
    emailVerifiedAt?: Date
    verifiedBadge?: boolean

    plan: PlanKey
    planExpiresAt?: Date
    trialEndsAt?: Date
    limitOverrides?: Partial<PlanLimits>

    lastLoginAt?: Date
    loginCount: number
    deletedAt?: Date

    // Virtual: `plan !== "free"`
    isPremium: boolean
}