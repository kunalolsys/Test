import ApiError from "../utils/ApiError.js";

export const checkPermission = (permission) => (req, res, next) => {
  const perms = req.user?.effectivePermissions || [];
  if (perms.includes("*") || perms.includes(permission)) {
    return next();
  }
  return next(
    new ApiError(403, `Access Denied — Missing permission: ${permission}`),
  );
};
