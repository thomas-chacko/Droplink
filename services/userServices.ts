import axiosInstance from "@/axios/config";
import { API_ENDPOINTS } from "@/urls";
import { User } from "@/types/user";

export interface UpdateUserData {
    username?: string;
    name?: string;
    bio?: string;
    location?: string;
    avatar?: string;
    coverImage?: string;
    socialLinks?: { [key: string]: string };
    settings?: {
        isPublic?: boolean;
        seoTitle?: string;
        seoDescription?: string;
    };
}

export const userServices = {
    getMe: async () => {
        const response = await axiosInstance.get<{
            success: boolean;
            message: string;
            data: User;
        }>(API_ENDPOINTS.ME.BASE);
        return response.data;
    },

    updateMe: async (data: UpdateUserData) => {
        const response = await axiosInstance.put<{
            success: boolean;
            message: string;
            data: User;
        }>(API_ENDPOINTS.ME.BASE, data);
        return response.data;
    },

    deleteMe: async () => {
        const response = await axiosInstance.delete<{
            success: boolean;
            message: string;
        }>(API_ENDPOINTS.ME.BASE);
        return response.data;
    },

    updateTheme: async (theme: {
        bgColor?: string;
        textColor?: string;
        bgStyle?: "light" | "dark" | "gradient";
        buttonStyle?: "rounded" | "square" | "outline";
    }) => {
        const response = await axiosInstance.put<{
            success: boolean;
            message: string;
            data: User["theme"];
        }>(API_ENDPOINTS.ME.THEME, theme);
        return response.data;
    },

    updateSettings: async (settings: UpdateUserData["settings"]) => {
        const response = await axiosInstance.put<{
            success: boolean;
            message: string;
            data: User["settings"];
        }>(API_ENDPOINTS.ME.SETTINGS, settings);
        return response.data;
    },

    checkUsernameAvailable: async (username: string) => {
        const response = await axiosInstance.get<{
            success: boolean;
            message: string;
            data: { available: boolean; username?: string; reason?: string };
        }>(API_ENDPOINTS.ME.USERNAME_AVAILABLE, { params: { u: username } });
        return response.data;
    },

    getUserById: async (id: string) => {
        const response = await axiosInstance.get<{
            success: boolean;
            message: string;
            data: User;
        }>(API_ENDPOINTS.USER.BY_ID(id));
        return response.data;
    },

    updateUser: async (id: string, data: UpdateUserData) => {
        const response = await axiosInstance.put<{
            success: boolean;
            message: string;
            data: User;
        }>(API_ENDPOINTS.USER.BY_ID(id), data);
        return response.data;
    },
};
