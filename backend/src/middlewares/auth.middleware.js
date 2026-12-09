import { verifyAccessToken } from "../utils/jwt.js";
import User from "../models/User.model.js";
import ApiError from "../utils/ApiError.js";

export function resolveEffectivePermissions(user) {
  if (!user || !user.role) return [];
  const roleName = String(user.role.name || "").toLowerCase();
  if (roleName === "admin/owner" || roleName === "super admin") {
    return ["*"];
  }
  const rolePerms = (user.role.permissions || []).map((p) =>
    typeof p === "object" ? p.name : String(p),
  );
  const granted = Array.isArray(user.grantedPermissions)
    ? user.grantedPermissions
    : [];
  const revokedSet = new Set(
    Array.isArray(user.revokedPermissions) ? user.revokedPermissions : [],
  );

  const merged = new Set([...rolePerms, ...granted]);
  for (const r of revokedSet) {
    merged.delete(r);
  }
  return Array.from(merged);
}

export async function authenticate(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ")
      ? header.slice(7)
      : req.cookies?.accessToken;
    if (!token) throw new ApiError(401, "Authentication required");

    const payload = verifyAccessToken(token);
    const user = await User.findOne({
      _id: payload.sub,
      isDeleted: false,
      isActive: true,
    }).populate({
      path: "role",
      match: { isDeleted: false },
      populate: { path: "permissions", match: { isDeleted: false } },
    });

    if (!user || !user.role) {
      throw new ApiError(401, "User account is unavailable");
    }

    user.effectivePermissions = resolveEffectivePermissions(user);
    req.user = user;
    next();
  } catch (err) {
    next(
      err instanceof ApiError
        ? err
        : new ApiError(401, "Invalid or expired access token"),
    );
  }
}
