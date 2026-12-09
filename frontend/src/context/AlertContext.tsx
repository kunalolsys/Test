import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";

export interface LiveAlert {
  _id: string;
  type: string;
  severity: "info" | "warning" | "critical";
  title: string;
  message: string;
  route: string;
  entityType?: string;
  entityId?: string;
  targetRoles: string[];
  isRead: boolean;
  createdAt: string;
}

interface AlertContextValue {
  alerts: LiveAlert[];
  unreadCount: number;
  refreshAlerts: () => Promise<void>;
  markAsRead: (alertId?: string) => Promise<void>;
}

const AlertContext = createContext<AlertContextValue | null>(null);

export const AlertProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const toast = useToast();
  const [alerts, setAlerts] = useState<LiveAlert[]>([]);

  const refreshAlerts = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const res = await api.get("/erp/alerts");
      setAlerts(res.data?.data || []);
    } catch {
      // silent
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshAlerts();
  }, [refreshAlerts]);

  useEffect(() => {
    if (!isAuthenticated || !user) return;
    const socketUrl = import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";
    const socket: Socket = io(socketUrl, { withCredentials: true });

    socket.on("hmq:alert", (incoming: LiveAlert) => {
      const roleName = user.role?.name || "";
      const isRelevant =
        roleName.toLowerCase() === "admin/owner" ||
        (incoming.targetRoles || []).includes(roleName);

      if (!isRelevant) return;

      setAlerts((prev) => [{ ...incoming, isRead: false }, ...prev].slice(0, 40));

      if (incoming.severity === "critical") {
        toast.error(`${incoming.title} — ${incoming.message}`);
      } else if (incoming.severity === "warning") {
        toast.warning(`${incoming.title} — ${incoming.message}`);
      } else {
        toast.info(`${incoming.title}`);
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [isAuthenticated, user, toast]);

  const markAsRead = async (alertId?: string) => {
    try {
      await api.post("/erp/alerts/mark-read", { alertId });
      setAlerts((prev) =>
        prev.map((a) => (!alertId || a._id === alertId ? { ...a, isRead: true } : a))
      );
    } catch {
      // silent
    }
  };

  const unreadCount = alerts.filter((a) => !a.isRead).length;

  return (
    <AlertContext.Provider value={{ alerts, unreadCount, refreshAlerts, markAsRead }}>
      {children}
    </AlertContext.Provider>
  );
};

export const useAlerts = () => {
  const ctx = useContext(AlertContext);
  if (!ctx) throw new Error("useAlerts must be used inside AlertProvider");
  return ctx;
};
