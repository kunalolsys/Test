import mongoose from "mongoose";
import { auditFields, schemaOptions } from "./_base.js";

const stockInItemSchema = new mongoose.Schema(
  {
    material: { type: mongoose.Schema.Types.ObjectId, ref: "RawMaterial", required: true },
    invoiceQty: { type: Number, required: true, min: 0 },
    physicalQty: { type: Number, required: true, min: 0 },
    acceptedQty: { type: Number, required: true, min: 0 },
    inspectionPendingQty: { type: Number, default: 0, min: 0 },
    shortQty: { type: Number, default: 0, min: 0 },
    excessQty: { type: Number, default: 0, min: 0 },
    damagedQty: { type: Number, default: 0, min: 0 },
    rejectedQty: { type: Number, default: 0, min: 0 },
    rate: { type: Number, required: true, min: 0 },
    batchNo: { type: String, trim: true, default: "" },
    rackLocation: { type: String, trim: true, default: "" },
    conditionRemarks: { type: String, default: "" },
  },
  { _id: false },
);

const schema = new mongoose.Schema(
  {
    grnNumber: { type: String, required: true, unique: true, immutable: true },
    poRef: { type: mongoose.Schema.Types.ObjectId, ref: "PurchaseOrder", default: null },
    supplier: { type: mongoose.Schema.Types.ObjectId, ref: "Supplier", required: true },
    invoiceNumber: { type: String, required: true, trim: true },
    invoiceDate: { type: Date, required: true },
    receivedDate: { type: Date, default: Date.now },
    items: { type: [stockInItemSchema], required: true },
    remarks: { type: String, default: "" },
    status: {
      type: String,
      enum: ["Draft", "Submitted", "Approved", "Posted", "Cancelled", "Reversed"],
      default: "Draft",
    },
    submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    approvedAt: { type: Date, default: null },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    postedAt: { type: Date, default: null },
    reversalReason: { type: String, default: null },
    ...auditFields,
  },
  schemaOptions,
);

schema.index({ poRef: 1, status: 1 });
schema.index({ supplier: 1, status: 1, createdAt: -1 });
schema.index({ status: 1, receivedDate: -1 });
export default mongoose.model("StockIn", schema);
