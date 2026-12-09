import mongoose from "mongoose";
import { schemaOptions } from "./_base.js";

const schema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: "HMQ_FACTORY_RULES" },
    allowGrnWithoutPo: { type: Boolean, default: true },
    valuationMethod: { type: String, enum: ["WEIGHTED_AVG", "FIFO"], default: "WEIGHTED_AVG" },
    reserveStockOnOrderApproval: { type: Boolean, default: false },
    trackDieAsStockItem: { type: Boolean, default: false },
    requireDispatchApproval: { type: Boolean, default: false },
    requireAdjustmentApproval: { type: Boolean, default: true },
    unitConversions: [
      {
        fromUnit: { type: String, required: true },
        toUnit: { type: String, default: "KG" },
        factor: { type: Number, required: true, min: 0.0001 },
        approvedByOwner: { type: Boolean, default: true },
      },
    ],
    shifts: [
      {
        name: { type: String, required: true },
        startTime: { type: String, required: true },
        endTime: { type: String, required: true },
        closingCutoffMinutes: { type: Number, default: 30 },
        closingsPerShift: { type: Number, default: 1 },
      },
    ],
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  schemaOptions,
);
export default mongoose.model("SystemSetting", schema);
