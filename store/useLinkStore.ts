import { create } from "zustand";
import { CreateLinkInput, LinkItem, linkServices } from "@/services/linkServices";
import type { ApiErrorLike } from "@/types/api-error";
import { useToastStore } from "./useToastStore";

interface LinkState {
    links: LinkItem[];
    isLoading: boolean;
    error: string | null;
    fetchLinks: () => Promise<void>;
    addLink: (link: CreateLinkInput) => Promise<boolean>;
    updateLink: (link: LinkItem) => Promise<boolean>;
    deleteLink: (linkId: string) => Promise<void>;
    toggleLink: (linkId: string) => Promise<void>;
    duplicateLink: (linkId: string) => Promise<void>;
    reorderLinks: (reordered: LinkItem[]) => Promise<void>;
}

function getErrorMessage(err: unknown, fallback: string): string {
    const apiErr = err as ApiErrorLike;
    return apiErr.response?.data?.message || fallback;
}

export const useLinkStore = create<LinkState>((set, get) => ({
    links: [],
    isLoading: false,
    error: null,

    fetchLinks: async () => {
        try {
            set({ isLoading: true, error: null });
            const response = await linkServices.getAllLinks();
            if (response.success) {
                set({ links: response.data });
            }
        } catch {
            set({ error: "Failed to fetch links" });
            useToastStore.getState().addToast("Failed to fetch links", "error");
        } finally {
            set({ isLoading: false });
        }
    },

    addLink: async (link) => {
        if (!link.title?.trim()) {
            useToastStore.getState().addToast("Title is required", "error");
            return false;
        }
        try {
            set({ isLoading: true, error: null });
            const response = await linkServices.createLink(link);
            if (response.success) {
                set({ links: [...get().links, response.data] });
                useToastStore.getState().addToast("Link added successfully", "success");
                return true;
            }
            return false;
        } catch (err) {
            const msg = getErrorMessage(err, "Failed to add link");
            set({ error: msg });
            useToastStore.getState().addToast(msg, "error");
            return false;
        } finally {
            set({ isLoading: false });
        }
    },

    updateLink: async (link) => {
        const previous = get().links;
        try {
            set({ isLoading: true, error: null });
            set({ links: previous.map((l) => (l._id === link._id ? link : l)) });

            const response = await linkServices.updateLink(link);
            if (response.success) {
                set({ links: get().links.map((l) => (l._id === link._id ? response.data : l)) });
                useToastStore.getState().addToast("Link updated successfully", "success");
                return true;
            }
            set({ links: previous });
            return false;
        } catch (err) {
            const msg = getErrorMessage(err, "Failed to update link");
            set({ links: previous, error: msg });
            useToastStore.getState().addToast(msg, "error");
            return false;
        } finally {
            set({ isLoading: false });
        }
    },

    deleteLink: async (linkId) => {
        const previous = get().links;
        try {
            set({ isLoading: true, error: null });
            set({ links: previous.filter((l) => l._id !== linkId) });

            const response = await linkServices.deleteLink(linkId);
            if (response.success) {
                useToastStore.getState().addToast("Link deleted successfully", "success");
            } else {
                set({ links: previous });
                useToastStore.getState().addToast("Failed to delete link", "error");
            }
        } catch (err) {
            const msg = getErrorMessage(err, "Failed to delete link");
            set({ links: previous, error: msg });
            useToastStore.getState().addToast(msg, "error");
        } finally {
            set({ isLoading: false });
        }
    },

    toggleLink: async (linkId) => {
        const previous = get().links;
        set({
            links: previous.map((l) => (l._id === linkId ? { ...l, isActive: !l.isActive } : l)),
        });

        try {
            const response = await linkServices.toggleLink(linkId);
            if (response.success) {
                set({
                    links: get().links.map((l) => (l._id === linkId ? response.data : l)),
                });
            } else {
                set({ links: previous });
            }
        } catch {
            set({ links: previous });
            useToastStore.getState().addToast("Failed to toggle link", "error");
        }
    },

    duplicateLink: async (linkId) => {
        try {
            const response = await linkServices.duplicateLink(linkId);
            if (response.success) {
                set({ links: [...get().links, response.data] });
                useToastStore.getState().addToast("Link duplicated", "success");
            }
        } catch (err) {
            const msg = getErrorMessage(err, "Failed to duplicate link");
            useToastStore.getState().addToast(msg, "error");
        }
    },

    reorderLinks: async (reordered) => {
        const previous = get().links;
        const withOrder = reordered.map((l, idx) => ({ ...l, order: idx }));
        set({ links: withOrder });

        try {
            await linkServices.reorderLinks(withOrder.map((l, idx) => ({ id: l._id, order: idx })));
        } catch {
            set({ links: previous });
            useToastStore.getState().addToast("Failed to save link order", "error");
        }
    },
}));
