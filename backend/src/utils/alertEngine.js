import AlertNotification from "../models/AlertNotification.model.js";
import logger from "./logger.js";

let ioInstance = null;

export function setSocketIO(io) {
  ioInstance = io;
}

export function getSocketIO() {
  return ioInstance;
}

export async function emitAlert({
  type,
  severity = "info",
  title,
  message,
  route = "/",
  entityType = "",
  entityId = "",
  targetRoles = ["Admin/Owner"],
}) {
  try {
    const alert = await AlertNotification.create({
      type,
      severity,
      title,
      message,
      route,
      entityType,
      entityId: String(entityId || ""),
      targetRoles,
    });

    if (ioInstance) {
      ioInstance.emit("hmq:alert", alert.toObject());
    }
    return alert;
  } catch (err) {
    logger.error({ err }, "Failed to emit live alert");
    return null;
  }
}
