import React, { useState } from "react";
import { ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { AuthLayout } from "@/components/AuthLayout";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { COMMON_UI } from "@/theme/tokens";

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const toast = useToast();
  const [email, setEmail] = useState("admin@hmqshoes.com");
  const [password, setPassword] = useState("Admin@12345");
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      toast.success("Welcome to HMQ Shoes Venture ERP");
      navigate("/");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Invalid credentials");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="HMQ Shoes Venture ERP"
      subtitle="Sign in to access Sole Manufacturing, Raw Material Ledger, Floor Job Cards, and Dispatch."
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">Work Email</label>
          <div className="relative">
            <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={`${COMMON_UI.inputBase} pl-10`} />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">Password</label>
          <div className="relative">
            <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input type={showPass ? "text" : "password"} required value={password} onChange={(e) => setPassword(e.target.value)} className={`${COMMON_UI.inputBase} pl-10 pr-10`} />
            <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] cursor-pointer">
              {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
        </div>
        <button type="submit" disabled={submitting} className={`${COMMON_UI.pillBtnPrimary} w-full py-3 mt-1`}>
          <span>{submitting ? "Signing in..." : "Sign in to Factory ERP"}</span>
          <ArrowRight size={15} />
        </button>
      </form>
    </AuthLayout>
  );
};
