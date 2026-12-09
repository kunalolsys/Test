import User from "../models/User.model.js";
import Role from "../models/Role.model.js";
import { hashPassword } from "../utils/password.js";
import { getPagination, getMeta } from "../utils/pagination.js";
import { escapeRegex } from "../utils/sanitize.js";
import { writeAudit } from "../utils/auditLogger.js";
import ApiError from "../utils/ApiError.js";

export async function listUsers(q = {}) {
  const { page, limit, skip } = getPagination(q);
  const f = { isDeleted: false };
  if (q.search) {
    const re = new RegExp(escapeRegex(q.search), "i");
    f.$or = [{ fullName: re }, { email: re }, { employeeCode: re }, { department: re }];
  }
  if (q.role) f.role = q.role;

  const [data, total] = await Promise.all([
    User.find(f).populate("role", "name permissions").sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    User.countDocuments(f),
  ]);
  return { data, meta: getMeta(page, limit, total) };
}

export async function createUser(body, req) {
  const exists = await User.findOne({
    $or: [{ email: body.email.toLowerCase() }, { employeeCode: body.employeeCode.trim() }],
    isDeleted: false,
  });
  if (exists) throw new ApiError(400, "User with this email or employee code already exists");

  const role = await Role.findById(body.role);
  if (!role) throw new ApiError(404, "Selected role not found");

  const password = await hashPassword(body.password || "Hmq@12345");
  const user = await User.create({
    employeeCode: body.employeeCode.trim().toUpperCase(),
    fullName: body.fullName.trim(),
    email: body.email.toLowerCase().trim(),
    phoneNumber: body.phoneNumber || null,
    department: body.department || "Production",
    shift: body.shift || "General",
    role: role._id,
    password,
    grantedPermissions: Array.isArray(body.grantedPermissions) ? body.grantedPermissions : [],
    revokedPermissions: Array.isArray(body.revokedPermissions) ? body.revokedPermissions : [],
    isActive: body.isActive !== false,
    createdBy: req.user?._id || null,
  });

  await writeAudit({ req, module: "users", entityType: "User", entityId: user._id, action: "CREATE", newValues: { employeeCode: user.employeeCode, fullName: user.fullName, role: role.name } });
  return user;
}

export async function updateUser(id, body, req) {
  const existing = await User.findOne({ _id: id, isDeleted: false });
  if (!existing) throw new ApiError(404, "Employee not found");

  const updates = { updatedBy: req.user?._id || null };
  if (body.fullName !== undefined) updates.fullName = body.fullName.trim();
  if (body.phoneNumber !== undefined) updates.phoneNumber = body.phoneNumber;
  if (body.department !== undefined) updates.department = body.department;
  if (body.shift !== undefined) updates.shift = body.shift;
  if (body.role !== undefined) updates.role = body.role;
  if (body.isActive !== undefined) updates.isActive = Boolean(body.isActive);
  if (Array.isArray(body.grantedPermissions)) updates.grantedPermissions = body.grantedPermissions;
  if (Array.isArray(body.revokedPermissions)) updates.revokedPermissions = body.revokedPermissions;
  if (body.password && body.password.trim().length >= 6) {
    updates.password = await hashPassword(body.password.trim());
  }

  const updated = await User.findByIdAndUpdate(id, { $set: updates }, { new: true }).populate("role", "name");
  await writeAudit({ req, module: "users", entityType: "User", entityId: id, action: "UPDATE", newValues: updates });
  return updated;
}

export async function deleteUser(id, req) {
  const doc = await User.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { $set: { isDeleted: true, isActive: false, deletedAt: new Date(), deletedBy: req.user._id } },
    { new: true },
  );
  if (!doc) throw new ApiError(404, "Employee not found");
  await writeAudit({ req, module: "users", entityType: "User", entityId: id, action: "DELETE" });
  return doc;
}
