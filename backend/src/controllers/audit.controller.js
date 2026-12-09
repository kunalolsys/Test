import AuditLog from "../models/AuditLog.model.js";
import { getPagination, getMeta } from "../utils/pagination.js";
import { success } from "../utils/ApiResponse.js";
export const list = async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const f = {};
  for (const k of ["module", "action", "performedBy", "entityType"])
    if (req.query[k]) f[k] = req.query[k];
  if (req.query.fromDate || req.query.toDate) {
    f.createdAt = {};
    if (req.query.fromDate) f.createdAt.$gte = new Date(req.query.fromDate);
    if (req.query.toDate) f.createdAt.$lte = new Date(req.query.toDate);
  }
  const [data, total] = await Promise.all([
    AuditLog.find(f).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    AuditLog.countDocuments(f),
  ]);
  return success(
    res,
    "Audit logs fetched",
    data,
    200,
    getMeta(page, limit, total),
  );
};
export const entity = async (req, res) =>
  success(
    res,
    "Entity audit history fetched",
    await AuditLog.find({
      entityType: req.params.entityType,
      entityId: req.params.entityId,
    })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean(),
  );
export const user = async (req, res) =>
  success(
    res,
    "User activity fetched",
    await AuditLog.find({ performedBy: req.params.userId })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean(),
  );
