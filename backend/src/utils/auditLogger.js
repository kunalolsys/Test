import AuditLog from "../models/AuditLog.model.js";
export async function writeAudit({
  req,
  module,
  entityType,
  entityId,
  action,
  oldValues = null,
  newValues = null,
  description = "",
}) {
  const user = req?.user;
  const changedFields =
    oldValues && newValues
      ? Object.keys(newValues).filter(
          (k) => JSON.stringify(oldValues[k]) !== JSON.stringify(newValues[k]),
        )
      : [];
  return AuditLog.create({
    module,
    entityType,
    entityId,
    action,
    performedBy: user?._id || null,
    performedByName: user?.fullName || "System",
    performedByEmail: user?.email || "",
    oldValues,
    newValues,
    changedFields,
    ipAddress: req?.ip,
    userAgent: req?.get?.("user-agent"),
    requestId: req?.id,
    description,
  });
}
