import axiosInstance from "@/axios/config";
import { API_ENDPOINTS } from "@/urls";
import { useAuthStore, User } from "@/store/useAuthStore";

interface LoginCredentials {
    email: string;
    password: string;
}

interface SignupCredentials {
    username: string;
    email: string;
    password: string;
}

interface AuthResponse {
    success: boolean;
    message: string;
    user?: User;
}

export interface SessionItem {
    id: string;
    userAgent: string;
    ip: string;
    createdAt: string;
    expiresAt: string;
    isCurrent: boolean;
}

export const authServices = {
    login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
        const response = await axiosInstance.post(API_ENDPOINTS.AUTH.LOGIN, credentials);
        return response.data;
    },

    signup: async (credentials: SignupCredentials): Promise<AuthResponse> => {
        const response = await axiosInstance.post(API_ENDPOINTS.AUTH.SIGNUP, credentials);
        return response.data;
    },

    logout: async () => {
        try {
            await axiosInstance.post(API_ENDPOINTS.AUTH.LOGOUT);
        } finally {
            useAuthStore.getState().clearAuth();
        }
    },

    verifyEmail: async (code: string) => {
        const response = await axiosInstance.post<{ success: boolean; message: string; data: { user: User } }>(
            API_ENDPOINTS.AUTH.VERIFY_EMAIL,
            { code }
        );
        if (response.data.data?.user) {
            useAuthStore.getState().setUser(response.data.data.user);
        }
        return response.data;
    },

    resendVerification: async () => {
        const response = await axiosInstance.post<{ success: boolean; message: string }>(
            API_ENDPOINTS.AUTH.RESEND_VERIFICATION
        );
        return response.data;
    },

    forgotPassword: async (email: string) => {
        const response = await axiosInstance.post<{ success: boolean; message: string }>(
            API_ENDPOINTS.AUTH.FORGOT_PASSWORD,
            { email }
        );
        return response.data;
    },

    resetPassword: async (payload: { token: string; password: string }) => {
        const response = await axiosInstance.post<{ success: boolean; message: string }>(
            API_ENDPOINTS.AUTH.RESET_PASSWORD,
            payload
        );
        return response.data;
    },

    changePassword: async (payload: { currentPassword?: string; newPassword: string }) => {
        const response = await axiosInstance.post<{ success: boolean; message: string }>(
            API_ENDPOINTS.AUTH.CHANGE_PASSWORD,
            payload
        );
        return response.data;
    },

    getSessions: async () => {
        const response = await axiosInstance.get<{ success: boolean; message: string; data: SessionItem[] }>(
            API_ENDPOINTS.AUTH.SESSIONS
        );
        return response.data;
    },

    revokeSession: async (id: string) => {
        const response = await axiosInstance.delete<{ success: boolean; message: string }>(
            API_ENDPOINTS.AUTH.SESSION_BY_ID(id)
        );
        return response.data;
    },

    // Loads the current user from the session cookie; never throws.
    fetchSession: async (): Promise<User | null> => {
        try {
            const response = await axiosInstance.get<AuthResponse>(API_ENDPOINTS.AUTH.ME);
            const user = response.data.user ?? null;
            if (user) {
                useAuthStore.getState().setUser(user);
            } else {
                useAuthStore.getState().clearAuth();
            }
            return user;
        } catch {
            useAuthStore.getState().clearAuth();
            return null;
        }
    },

    saveAuthData: (user: User) => {
        useAuthStore.getState().setUser(user);
    },

    getUser: (): User | null => {
        return useAuthStore.getState().user;
    },

    isAuthenticated: (): boolean => {
        return useAuthStore.getState().isAuthenticated;
    },
};
