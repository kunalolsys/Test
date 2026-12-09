import React, { useState } from "react";
import { ArrowRight, CheckCircle2, Eye, EyeOff, Lock, Mail, Phone, User } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import api from "@/lib/api";
import { useToast } from "@/context/ToastContext";
import { AuthLayout } from "@/components/AuthLayout";
import { COMMON_UI } from "@/theme/tokens";

type FormFields = {
    fullName: string;
    email: string;
    phoneNumber: string;
    password: string;
    confirmPassword: string;
};

export const RegisterPage: React.FC = () => {
    const toast = useToast();
    const navigate = useNavigate();

    const [form, setForm] = useState<FormFields>({
        fullName: "",
        email: "",
        phoneNumber: "",
        password: "",
        confirmPassword: "",
    });

    const [errors, setErrors] = useState<Partial<Record<keyof FormFields, string>>>({});
    const [showPwd, setShowPwd] = useState(false);
    const [showConfirmPwd, setShowConfirmPwd] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleChange = (field: keyof FormFields, value: string) => {
        setForm((prev) => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors((prev) => ({ ...prev, [field]: "" }));
        }
    };

    const getPasswordStrength = (pwd: string) => {
        let score = 0;
        if (pwd.length >= 6) score++;
        if (/[A-Z]/.test(pwd)) score++;
        if (/[0-9]/.test(pwd)) score++;
        if (/[^A-Za-z0-9]/.test(pwd)) score++;
        return score;
    };

    const validate = () => {
        const newErrors: Partial<Record<keyof FormFields, string>> = {};

        if (!form.fullName.trim()) {
            newErrors.fullName = "Full name is required.";
        } else if (form.fullName.trim().length < 2) {
            newErrors.fullName = "Full name must be at least 2 characters.";
        }

        if (!form.email.trim()) {
            newErrors.email = "Email address is required.";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
            newErrors.email = "Please enter a valid email address.";
        }

        if (form.phoneNumber.trim() && !/^[0-9+\s-]{8,15}$/.test(form.phoneNumber.trim())) {
            newErrors.phoneNumber = "Enter a valid mobile number (8–15 digits).";
        }

        if (!form.password) {
            newErrors.password = "Password is required.";
        } else if (form.password.length < 6) {
            newErrors.password = "Password must be at least 6 characters.";
        }

        if (!form.confirmPassword) {
            newErrors.confirmPassword = "Confirm password is required.";
        } else if (form.password !== form.confirmPassword) {
            newErrors.confirmPassword = "Passwords do not match.";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;

        setLoading(true);
        try {
            await api.post("/auth/register", {
                fullName: form.fullName.trim(),
                email: form.email.trim(),
                phoneNumber: form.phoneNumber.trim() || undefined,
                password: form.password,
            });
            toast.success("Account registered successfully! Please sign in.");
            navigate("/login");
        } catch (err: any) {
            const serverMsg = err.response?.data?.message;
            if (err.response?.status === 404) {
                toast.info(
                    "Self-registration is disabled. Ask Super Admin to add you via Sales Agents."
                );
            } else if (serverMsg?.toLowerCase().includes("email")) {
                setErrors((prev) => ({ ...prev, email: serverMsg }));
            } else {
                toast.error(serverMsg || "Registration failed.");
            }
        } finally {
            setLoading(false);
        }
    };

    const getInputClass = (field: keyof FormFields, hasRightIcon = false) =>
        `${COMMON_UI.inputBase} pl-10 ${hasRightIcon ? "pr-10" : ""} ${errors[field]
            ? "!border-rose-500 focus:!border-rose-500 focus:!ring-rose-500/20"
            : ""
        }`;

    const pwdStrength = getPasswordStrength(form.password);

    return (
        <AuthLayout
            title="Create CRM Account"
            subtitle="Register a new sales team profile for JSA CRM"
            footer={
                <span>
                    Already have an account?{" "}
                    <Link
                        to="/login"
                        className="font-bold text-[#059669] dark:text-[#34D399] hover:underline"
                    >
                        Sign In
                    </Link>
                </span>
            }
        >
            <form onSubmit={handleSubmit} noValidate autoComplete="off" className="flex flex-col gap-3.5">
                {/* Hidden dummy inputs to prevent aggressive Chrome autofill */}
                <input type="text" name="fake_user" style={{ display: "none" }} tabIndex={-1} />
                <input type="password" name="fake_pass" style={{ display: "none" }} tabIndex={-1} />

                {/* Full Name */}
                <div>
                    <label className="block text-xs font-bold mb-1">Full Name *</label>
                    <div className="relative">
                        <User
                            size={15}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
                        />
                        <input
                            type="text"
                            name="reg_full_name"
                            autoComplete="off"
                            readOnly
                            onFocus={(e) => e.currentTarget.removeAttribute("readonly")}
                            value={form.fullName}
                            onChange={(e) => handleChange("fullName", e.target.value)}
                            placeholder="Enter full name"
                            className={getInputClass("fullName", true)}
                        />
                        {form.fullName.trim().length >= 2 && !errors.fullName && (
                            <CheckCircle2
                                size={15}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#10B981]"
                            />
                        )}
                    </div>
                    {errors.fullName && (
                        <p className="text-[11.5px] font-medium text-rose-500 mt-1 m-0">
                            {errors.fullName}
                        </p>
                    )}
                </div>

                {/* Email Address */}
                <div>
                    <label className="block text-xs font-bold mb-1">Email Address *</label>
                    <div className="relative">
                        <Mail
                            size={15}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
                        />
                        <input
                            type="email"
                            name="reg_work_email"
                            autoComplete="off"
                            readOnly
                            onFocus={(e) => e.currentTarget.removeAttribute("readonly")}
                            value={form.email}
                            onChange={(e) => handleChange("email", e.target.value)}
                            placeholder="agent@openlogicsys.com"
                            className={getInputClass("email")}
                        />
                    </div>
                    {errors.email && (
                        <p className="text-[11.5px] font-medium text-rose-500 mt-1 m-0">
                            {errors.email}
                        </p>
                    )}
                </div>

                {/* Mobile Number */}
                <div>
                    <label className="block text-xs font-bold mb-1">Mobile Number</label>
                    <div className="relative">
                        <Phone
                            size={15}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
                        />
                        <input
                            type="text"
                            name="reg_phone"
                            autoComplete="off"
                            readOnly
                            onFocus={(e) => e.currentTarget.removeAttribute("readonly")}
                            value={form.phoneNumber}
                            onChange={(e) => handleChange("phoneNumber", e.target.value)}
                            placeholder="e.g. 9876543210"
                            className={getInputClass("phoneNumber")}
                        />
                    </div>
                    {errors.phoneNumber && (
                        <p className="text-[11.5px] font-medium text-rose-500 mt-1 m-0">
                            {errors.phoneNumber}
                        </p>
                    )}
                </div>

                {/* Password */}
                <div>
                    <label className="block text-xs font-bold mb-1">Password *</label>
                    <div className="relative">
                        <Lock
                            size={15}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
                        />
                        <input
                            type={showPwd ? "text" : "password"}
                            name="reg_new_password"
                            autoComplete="new-password"
                            readOnly
                            onFocus={(e) => e.currentTarget.removeAttribute("readonly")}
                            value={form.password}
                            onChange={(e) => handleChange("password", e.target.value)}
                            placeholder="Minimum 6 characters"
                            className={getInputClass("password", true)}
                        />
                        <button
                            type="button"
                            onClick={() => setShowPwd((s) => !s)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                        >
                            {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                    </div>
                    {form.password && (
                        <div className="grid grid-cols-4 gap-1.5 mt-2">
                            {[1, 2, 3, 4].map((lvl) => (
                                <div
                                    key={lvl}
                                    className={`h-1 rounded-full transition-all ${pwdStrength >= lvl ? "bg-[#10B981]" : "bg-[var(--border-color)]"
                                        }`}
                                />
                            ))}
                        </div>
                    )}
                    {errors.password && (
                        <p className="text-[11.5px] font-medium text-rose-500 mt-1 m-0">
                            {errors.password}
                        </p>
                    )}
                </div>

                {/* Confirm Password */}
                <div>
                    <label className="block text-xs font-bold mb-1">Confirm Password *</label>
                    <div className="relative">
                        <Lock
                            size={15}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
                        />
                        <input
                            type={showConfirmPwd ? "text" : "password"}
                            name="reg_confirm_password"
                            autoComplete="new-password"
                            readOnly
                            onFocus={(e) => e.currentTarget.removeAttribute("readonly")}
                            value={form.confirmPassword}
                            onChange={(e) => handleChange("confirmPassword", e.target.value)}
                            placeholder="Re-enter password"
                            className={getInputClass("confirmPassword", true)}
                        />
                        <button
                            type="button"
                            onClick={() => setShowConfirmPwd((s) => !s)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                        >
                            {showConfirmPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                    </div>
                    {errors.confirmPassword && (
                        <p className="text-[11.5px] font-medium text-rose-500 mt-1 m-0">
                            {errors.confirmPassword}
                        </p>
                    )}
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className={`${COMMON_UI.pillBtnPrimary} w-full py-3 text-sm mt-2`}
                >
                    <span>{loading ? "Submitting..." : "Create Account"}</span>
                    <ArrowRight size={16} />
                </button>
            </form>
        </AuthLayout>
    );
};