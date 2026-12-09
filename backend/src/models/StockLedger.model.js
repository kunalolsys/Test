import mongoose from "mongoose";
import { schemaOptions } from "./_base.js";

const schema = new mongoose.Schema(
  {
    material: { type: mongoose.Schema.Types.ObjectId, ref: "RawMaterial", required: true },
    txnType: {
      type: String,
      enum: ["OPENING", "INWARD", "OUTWARD", "RETURN", "ADJUSTMENT", "REVERSAL"],
      required: true,
    },
    refModel: { type: String, required: true },
    refId: { type: mongoose.Schema.Types.ObjectId, required: true },
    refNumber: { type: String, required: true },
    batchNo: { type: String, default: "" },
    openingBalance: { type: Number, required: true },
    inQty: { type: Number, default: 0 },
    outQty: { type: Number, default: 0 },
    closingBalance: { type: Number, required: true },
    rate: { type: Number, default: 0 },
    valueImpact: { type: Number, default: 0 },
    remarks: { type: String, default: "" },
    actionBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  schemaOptions,
);

schema.index({ material: 1, createdAt: -1 });
schema.index({ txnType: 1, createdAt: -1 });
schema.index({ refId: 1, refModel: 1 });
export default mongoose.model("StockLedger", schema);
