import mongoose from "mongoose";
import { schemaOptions } from "./_base.js";

const schema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: [
        "LOW_STOCK",
        "CRITICAL_STOCK",
        "ORDER_APPROVAL_PENDING",
        "ORDER_APPROVED",
        "ORDER_RETURNED",
        "CAPACITY_OVERLOAD",
        "SHIFT_CLOSING_LATE",
        "STOCK_IN_POSTED",
        "PACKING_POSTED",
        "DISPATCH_POSTED",
      ],
      required: true,
    },
    severity: {
      type: String,
      enum: ["info", "warning", "critical"],
      default: "info",
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    route: { type: String, default: "/" },
    entityType: { type: String, default: "" },
    entityId: { type: String, default: "" },
    targetRoles: [{ type: String }],
    readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  },
  schemaOptions,
);

schema.index({ createdAt: -1 });
schema.index({ targetRoles: 1, createdAt: -1 });
export default mongoose.model("AlertNotification", schema);
