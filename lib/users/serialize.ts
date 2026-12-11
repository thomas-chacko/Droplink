import type { PlanKey, UserRole, UserStatus } from "@/constants/enums";

interface UserLike {
    _id: unknown;
    username: string;
    email: string;
    role: UserRole;
    plan: PlanKey;
    status: UserStatus;
    emailVerified: boolean;
    isPremium: boolean;
}

export const toAuthUser = (user: UserLike) => ({
    id: String(user._id),
    username: user.username,
    email: user.email,
    role: user.role,
    plan: user.plan,
    status: user.status,
    emailVerified: Boolean(user.emailVerified),
    isPremium: user.isPremium,
});
