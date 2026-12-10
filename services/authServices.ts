import axiosInstance from "@/axios/config"
import { API_ENDPOINTS } from "@/urls"
import { useAuthStore, User } from "@/store/useAuthStore"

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
    }
}