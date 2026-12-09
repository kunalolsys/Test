import api from "@/lib/api";

// src/services/auth.service.ts
export const authService = {
    login: async (email: string, password: string) => {
        const res = await api.post("/auth/login", { email, password });
        return res.data?.data || res.data; // { accessToken, user }
    },

    logout: async () => {
        // Sends httpOnly cookie automatically via withCredentials: true
        await api.post("/auth/logout").catch(() => { });
    },

    forgotPassword: async (email: string) => {
        const res = await api.post("/auth/forgot-password", { email });
        return res.data?.data || res.data;
    },

    resetPassword: async (token: string, password: string) => {
        const res = await api.post("/auth/reset-password", { token, password });
        return res.data?.data || res.data;
    },

    changePassword: async (currentPassword: string, password: string) => {
        const res = await api.post("/auth/change-password", { currentPassword, password });
        return res.data?.data || res.data;
    },

    getMe: async () => {
        const res = await api.get("/auth/me");
        return res.data?.data || res.data;
    },
};