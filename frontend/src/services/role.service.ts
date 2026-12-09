import api from "@/lib/api";

export interface RolePayload {
    name: string;
    permissions: string[];
}

export const roleService = {
    list: async (params?: { page?: number; limit?: number; search?: string }) => {
        const res = await api.get("/roles", { params });
        return res.data; // { success, message, data: [...], meta: {...} }
    },

    dropdown: async () => {
        const res = await api.get("/roles/dropdown");
        return res.data?.data || res.data || [];
    },

    create: async (payload: RolePayload) => {
        const res = await api.post("/roles", payload);
        return res.data?.data || res.data;
    },

    update: async (id: string, payload: RolePayload) => {
        const res = await api.put(`/roles/${id}`, payload);
        return res.data?.data || res.data;
    },

    remove: async (id: string) => {
        const res = await api.delete(`/roles/${id}`);
        return res.data;
    },

    getPermissionsList: async () => {
        const res = await api.get("/permissions", { params: { page: 1, limit: 200 } });
        return res.data?.data || res.data || [];
    },
};