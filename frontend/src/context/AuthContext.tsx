import React, { createContext, useContext, useEffect, useState } from "react";
import { authService } from "@/services/auth.service";

export interface AuthUser {
  id: string;
  _id?: string;
  employeeCode?: string;
  fullName: string;
  email: string;
  phoneNumber?: string | null;
  department?: string;
  shift?: string;
  grantedPermissions?: string[];
  revokedPermissions?: string[];
  effectivePermissions?: string[];
  role: {
    _id: string;
    name: string;
    permissions?: Array<{ _id: string; name: string } | string>;
  };
}

interface AuthContextValue {
  user: AuthUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  initializing: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  hasPermission: (perm: string) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [accessToken, setAccessToken] = useState<string | null>(() =>
    localStorage.getItem("jsa_access_token")
  );

  const [user, setUser] = useState<AuthUser | null>(() => {
    const token = localStorage.getItem("jsa_access_token");
    if (!token) return null;
    const raw = localStorage.getItem("jsa_crm_user");
    return raw ? JSON.parse(raw) : null;
  });

  const [initializing, setInitializing] = useState<boolean>(Boolean(accessToken));

  useEffect(() => {
    if (!accessToken) {
      setUser(null);
      setInitializing(false);
      return;
    }

    authService
      .getMe()
      .then((profile) => {
        if (profile) {
          setUser((prev) => ({ ...prev, ...profile }));
          localStorage.setItem("jsa_crm_user", JSON.stringify(profile));
        }
      })
      .catch((err) => {
        const status = err?.response?.status;
        if (status === 401 || status === 403) {
          localStorage.removeItem("jsa_access_token");
          localStorage.removeItem("jsa_crm_user");
          setAccessToken(null);
          setUser(null);
        }
      })
      .finally(() => {
        setInitializing(false);
      });
  }, [accessToken]);

  useEffect(() => {
    const onAuthExpired = () => {
      setAccessToken(null);
      setUser(null);
    };
    window.addEventListener("jsa:auth-expired", onAuthExpired);
    return () => window.removeEventListener("jsa:auth-expired", onAuthExpired);
  }, []);

  const login = async (email: string, password: string) => {
    const data = await authService.login(email, password);
    localStorage.setItem("jsa_access_token", data.accessToken);
    localStorage.setItem("jsa_crm_user", JSON.stringify(data.user));
    setAccessToken(data.accessToken);
    setUser(data.user);
  };

  const logout = async () => {
    await authService.logout();
    localStorage.removeItem("jsa_access_token");
    localStorage.removeItem("jsa_crm_user");
    setAccessToken(null);
    setUser(null);
  };

  const hasPermission = (perm: string) => {
    if (!user) return false;
    const roleName = String(user.role?.name || "").toLowerCase();
    if (roleName === "admin/owner" || roleName === "super admin") return true;

    if (Array.isArray(user.effectivePermissions)) {
      return user.effectivePermissions.includes("*") || user.effectivePermissions.includes(perm);
    }

    const rolePerms = (user.role?.permissions || []).map((p) =>
      typeof p === "object" ? p.name : String(p)
    );
    const granted = user.grantedPermissions || [];
    const revoked = new Set(user.revokedPermissions || []);
    const merged = new Set([...rolePerms, ...granted]);
    for (const r of revoked) merged.delete(r);
    return merged.has(perm);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        isAuthenticated: Boolean(accessToken),
        initializing,
        login,
        logout,
        hasPermission,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be inside AuthProvider");
  return ctx;
};
