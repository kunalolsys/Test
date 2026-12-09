import mongoose from "mongoose";
import { auditFields, schemaOptions } from "./_base.js";

const poItemSchema = new mongoose.Schema(
  {
    material: { type: mongoose.Schema.Types.ObjectId, ref: "RawMaterial", required: true },
    orderedQty: { type: Number, required: true, min: 0.001 },
    receivedQty: { type: Number, default: 0, min: 0 },
    pendingQty: { type: Number, default: 0, min: 0 },
    shortQty: { type: Number, default: 0, min: 0 },
    excessQty: { type: Number, default: 0, min: 0 },
    rate: { type: Number, required: true, min: 0 },
    amount: { type: Number, default: 0 },
  },
  { _id: false },
);

const schema = new mongoose.Schema(
  {
    poNumber: { type: String, required: true, unique: true, immutable: true },
    supplier: { type: mongoose.Schema.Types.ObjectId, ref: "Supplier", required: true },
    poDate: { type: Date, default: Date.now },
    expectedDeliveryDate: { type: Date, required: true },
    items: { type: [poItemSchema], required: true },
    totalAmount: { type: Number, default: 0 },
    remarks: { type: String, default: "" },
    status: {
      type: String,
      enum: ["Draft", "Submitted", "Approved", "Partially Received", "Completed", "Cancelled"],
      default: "Draft",
    },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    approvedAt: { type: Date, default: null },
    ...auditFields,
  },
  schemaOptions,
);

schema.index({ supplier: 1, status: 1, createdAt: -1 });
schema.index({ status: 1, expectedDeliveryDate: 1 });
schema.index({ "items.material": 1 });
export default mongoose.model("PurchaseOrder", schema);
