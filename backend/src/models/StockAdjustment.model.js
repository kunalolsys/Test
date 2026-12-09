import mongoose from "mongoose";
import { auditFields, schemaOptions } from "./_base.js";

const schema = new mongoose.Schema(
  {
    adjNumber: { type: String, required: true, unique: true, immutable: true },
    material: { type: mongoose.Schema.Types.ObjectId, ref: "RawMaterial", required: true },
    systemQty: { type: Number, required: true },
    physicalQty: { type: Number, required: true, min: 0 },
    diffQty: { type: Number, required: true },
    reason: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["Draft", "Submitted", "Approved", "Posted", "Cancelled"],
      default: "Submitted",
    },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    postedAt: { type: Date, default: null },
    ...auditFields,
  },
  schemaOptions,
);

schema.index({ material: 1, status: 1, createdAt: -1 });
export default mongoose.model("StockAdjustment", schema);
