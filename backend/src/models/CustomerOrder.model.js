import mongoose from "mongoose";
import { auditFields, schemaOptions } from "./_base.js";

const schema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true, immutable: true },
    customerName: { type: String, required: true, trim: true },
    customerContact: { type: String, trim: true, default: "" },
    soleProduct: { type: mongoose.Schema.Types.ObjectId, ref: "SoleProduct", required: true },
    colour: { type: mongoose.Schema.Types.ObjectId, ref: "Colour", required: true },
    size: { type: String, trim: true, default: "Assorted" },
    qty: { type: Number, required: true, min: 1 },
    plannedQty: { type: Number, default: 0, min: 0 },
    producedQty: { type: Number, default: 0, min: 0 },
    rejectedQty: { type: Number, default: 0, min: 0 },
    packedQty: { type: Number, default: 0, min: 0 },
    dispatchedQty: { type: Number, default: 0, min: 0 },
    orderDate: { type: Date, default: Date.now },
    deliveryDate: { type: Date, required: true },
    priority: { type: String, enum: ["Normal", "High", "Urgent"], default: "Normal" },
    remarks: { type: String, default: "" },
    status: {
      type: String,
      enum: ["Draft", "Submitted", "Approved", "Rejected", "Returned", "Completed", "Cancelled"],
      default: "Draft",
    },
    gmRemarks: { type: String, default: "" },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    approvedAt: { type: Date, default: null },
    ...auditFields,
  },
  schemaOptions,
);

schema.index({ status: 1, deliveryDate: 1, priority: -1 });
schema.index({ customerName: 1, status: 1 });
schema.index({ soleProduct: 1, colour: 1 });
export default mongoose.model("CustomerOrder", schema);
