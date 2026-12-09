import api from "@/lib/api";

export interface AuditLogQuery {
    page?: number;
    limit?: number;
    module?: string;
    action?: string;
    performedBy?: string;
    entityType?: string;
    fromDate?: string;
    toDate?: string;
}

export const auditService = {
    async list(params: AuditLogQuery = {}) {
        const cleanParams: Record<string, any> = {};
        Object.entries(params).forEach(([k, v]) => {
            if (v !== undefined && v !== null && v !== "") {
                cleanParams[k] = v;
            }
        });
        const res = await api.get("/audit-logs", { params: cleanParams });
        return res.data;
    },

    async getByUser(userId: string) {
        const res = await api.get(`/audit-logs/user/${userId}`);
        return res.data?.data || [];
    },

    async getByEntity(entityType: string, entityId: string) {
        const res = await api.get(`/audit-logs/${entityType}/${entityId}`);
        return res.data?.data || [];
    },
};