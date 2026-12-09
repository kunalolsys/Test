import React from "react";
import { useAuth } from "@/context/AuthContext";
import { NoPermissionPage } from "@/components/NoPermissionPage";

interface PermissionGuardProps {
    permission: string;
    children: React.ReactNode;
    fallback?: React.ReactNode;
}

export const PermissionGuard: React.FC<PermissionGuardProps> = ({
    permission,
    children,
    fallback,
}) => {
    const { hasPermission, initializing } = useAuth();

    if (initializing) return null;

    if (!hasPermission(permission)) {
        if (fallback !== undefined) return <>{fallback}</>;
        return <NoPermissionPage requiredPermission={permission} />;
    }

    return <>{children}</>;
};