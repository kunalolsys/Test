import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

export const ProtectedRoute: React.FC = () => {
    const { isAuthenticated, initializing } = useAuth();
    const location = useLocation();

    if (initializing) {
        return (
            <div className="min-h-screen bg-[var(--bg-canvas)] flex items-center justify-center">
                <div className="flex items-center gap-3 rounded-full border border-[var(--border-color)] bg-[var(--bg-card)] px-5 py-2.5 text-xs font-semibold text-[var(--text-primary)] shadow-sm">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#10B981] animate-ping" />
                    <span>Verifying session...</span>
                </div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    return <Outlet />;
};

export const PublicOnlyRoute: React.FC = () => {
    const { isAuthenticated, initializing } = useAuth();

    if (initializing) return null;

    if (isAuthenticated) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
};