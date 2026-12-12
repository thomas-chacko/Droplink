import axiosInstance from "@/axios/config";
import type { LinkType } from "@/constants/enums";
import { API_ENDPOINTS } from "@/urls";

export interface LinkItem {
    _id: string;
    title: string;
    type?: LinkType;
    url?: string;
    isActive: boolean;
    icon?: string;
    thumbnail?: string;
    order?: number;
    description?: string;
    clickCount?: number;
    scheduledStart?: string | null;
    scheduledEnd?: string | null;
}

export type CreateLinkInput = Omit<LinkItem, "_id" | "clickCount">;

export const linkServices = {
    getAllLinks: async () => {
        const response = await axiosInstance.get<{
            success: boolean;
            message: string;
            data: LinkItem[];
        }>(API_ENDPOINTS.LINKS.ALL);
        return response.data;
    },

    createLink: async (link: CreateLinkInput) => {
        const response = await axiosInstance.post<{
            success: boolean;
            message: string;
            data: LinkItem;
        }>(API_ENDPOINTS.LINKS.CREATE, link);
        return response.data;
    },

    updateLink: async (link: LinkItem) => {
        const response = await axiosInstance.put<{
            success: boolean;
            message: string;
            data: LinkItem;
        }>(API_ENDPOINTS.LINKS.UPDATE(link._id), link);
        return response.data;
    },

    deleteLink: async (linkId: string) => {
        const response = await axiosInstance.delete<{
            success: boolean;
            message: string;
            data: LinkItem | null;
        }>(API_ENDPOINTS.LINKS.DELETE(linkId));
        return response.data;
    },

    reorderLinks: async (items: { id: string; order: number }[]) => {
        const response = await axiosInstance.put<{
            success: boolean;
            message: string;
        }>(API_ENDPOINTS.LINKS.REORDER, { items });
        return response.data;
    },

    toggleLink: async (linkId: string) => {
        const response = await axiosInstance.patch<{
            success: boolean;
            message: string;
            data: LinkItem;
        }>(API_ENDPOINTS.LINKS.TOGGLE(linkId));
        return response.data;
    },

    duplicateLink: async (linkId: string) => {
        const response = await axiosInstance.post<{
            success: boolean;
            message: string;
            data: LinkItem;
        }>(API_ENDPOINTS.LINKS.DUPLICATE(linkId));
        return response.data;
    },
};
