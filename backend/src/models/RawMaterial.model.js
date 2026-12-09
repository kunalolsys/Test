import mongoose from "mongoose";
import { auditFields, schemaOptions } from "./_base.js";

const schema = new mongoose.Schema(
  {
    code: { type: String, required: true, trim: true, uppercase: true },
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ["EVA compound", "rubber compound", "chemical", "pigment/colour", "packing material", "feed/other"],
      required: true,
    },
    unit: {
      type: String,
      enum: ["KG", "gram", "bag", "drum", "packet", "pair", "piece"],
      required: true,
      default: "KG",
    },
    minStock: { type: Number, required: true, min: 0, default: 0 },
    reorderLevel: { type: Number, required: true, min: 0, default: 0 },
    maxStock: { type: Number, min: 0, default: 0 },
    currentStock: { type: Number, min: 0, default: 0 },
    reservedStock: { type: Number, min: 0, default: 0 },
    avgRate: { type: Number, min: 0, default: 0 },
    defaultSupplier: { type: mongoose.Schema.Types.ObjectId, ref: "Supplier", default: null },
    rackLocation: { type: String, trim: true, default: "" },
    batchTracked: { type: Boolean, default: true },
    qualityStatus: { type: String, enum: ["Approved", "Hold", "Rejected"], default: "Approved" },
    isActive: { type: Boolean, default: true },
    ...auditFields,
  },
  schemaOptions,
);

schema.index({ code: 1 }, { unique: true, partialFilterExpression: { isDeleted: false } });
schema.index({ category: 1, isActive: 1, isDeleted: 1 });
schema.index({ currentStock: 1, reorderLevel: 1, minStock: 1 });
export default mongoose.model("RawMaterial", schema);
