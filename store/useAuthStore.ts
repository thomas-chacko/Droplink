import { create } from 'zustand';
import type { PlanKey, UserRole, UserStatus } from '@/constants/enums';
import type { PlanLimits } from '@/types/plan';

export interface User {
    id: string;
    username: string;
    email: string;
    avatar?: string;
    isPremium: boolean;
    emailVerified: boolean;
    role: UserRole;
    plan: PlanKey;
    status: UserStatus;
    trialEndsAt?: string | null;
    planExpiresAt?: string | null;
    limits?: PlanLimits;
    usage?: {
        links: number;
    };
}

interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    // False until the first /api/auth/me call finishes; guards wait on it.
    isInitialized: boolean;
    setUser: (user: User) => void;
    clearAuth: () => void;
    updateUser: (user: Partial<User>) => void;
}

// Not persisted: the session lives in an httpOnly cookie and the user is reloaded from /api/auth/me.
export const useAuthStore = create<AuthState>()((set) => ({
    user: null,
    isAuthenticated: false,
    isInitialized: false,

    setUser: (user) => set({ user, isAuthenticated: true, isInitialized: true }),

    clearAuth: () => set({ user: null, isAuthenticated: false, isInitialized: true }),

    updateUser: (userData) => set((state) => ({
        user: state.user ? { ...state.user, ...userData } : null
    })),
}));
