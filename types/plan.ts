export interface PlanLimits {
    maxLinks: number // -1 = unlimited
    maxTeamSeats: number
    analyticsRetentionDays: number
    canSchedule: boolean
    canRemoveBranding: boolean
    premiumThemes: boolean
    apiAccess: boolean
}
