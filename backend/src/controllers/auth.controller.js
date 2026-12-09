import * as auth from "../services/auth.service.js";
import { success } from "../utils/ApiResponse.js";
import { env } from "../config/env.js";

const cookieOptions = {
  httpOnly: true,
  secure: env.COOKIE_SECURE === "true",
  sameSite: env.COOKIE_SAME_SITE,
  path: "/",
};

export const login = async (req, res) => {
  const data = await auth.login({ ...req.body, req });
  res.cookie("refreshToken", data.refreshToken, {
    ...cookieOptions,
    maxAge: env.JWT_REFRESH_DAYS * 86400000,
  });
  return success(res, "Login successful", {
    accessToken: data.accessToken,
    user: data.user,
  });
};

export const refresh = async (req, res) => {
  const token = req.cookies?.refreshToken || req.body.refreshToken;
  const data = await auth.refresh({ token });
  res.cookie("refreshToken", data.refreshToken, {
    ...cookieOptions,
    maxAge: env.JWT_REFRESH_DAYS * 86400000,
  });
  return success(res, "Token refreshed", { accessToken: data.accessToken });
};

export const logout = async (req, res) => {
  await auth.logout(req.cookies?.refreshToken || req.body.refreshToken);
  res.clearCookie("refreshToken", cookieOptions);
  return success(res, "Logged out");
};

export const me = async (req, res) =>
  success(res, "Profile fetched", {
    id: req.user._id,
    _id: req.user._id,
    employeeCode: req.user.employeeCode,
    fullName: req.user.fullName,
    email: req.user.email,
    phoneNumber: req.user.phoneNumber,
    department: req.user.department,
    shift: req.user.shift,
    grantedPermissions: req.user.grantedPermissions || [],
    revokedPermissions: req.user.revokedPermissions || [],
    effectivePermissions: req.user.effectivePermissions || [],
    role: req.user.role,
  });

export const forgot = async (req, res) => {
  await auth.forgotPassword(req.body.email);
  return success(
    res,
    "If the account exists, password reset instructions have been sent",
  );
};

export const reset = async (req, res) => {
  await auth.resetPassword({ ...req.body, req });
  return success(res, "Password reset successful");
};

export const change = async (req, res) => {
  await auth.changePassword({ userId: req.user._id, ...req.body });
  return success(res, "Password changed; please log in again");
};
