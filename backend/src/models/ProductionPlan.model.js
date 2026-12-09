import mongoose from "mongoose";
import { auditFields, schemaOptions } from "./_base.js";

const schema = new mongoose.Schema(
  {
    planNumber: { type: String, required: true, unique: true, immutable: true },
    order: { type: mongoose.Schema.Types.ObjectId, ref: "CustomerOrder", required: true },
    machine: { type: mongoose.Schema.Types.ObjectId, ref: "Machine", required: true },
    dieMould: { type: mongoose.Schema.Types.ObjectId, ref: "DieMould", required: true },
    planDate: { type: Date, required: true },
    shift: { type: String, enum: ["Day", "Night"], required: true },
    plannedQty: { type: Number, required: true, min: 1 },
    capacityWarning: { type: String, default: null },
    remarks: { type: String, default: "" },
    status: {
      type: String,
      enum: ["Draft", "Approved", "In-Progress", "Completed", "Cancelled"],
      default: "Approved",
    },
    ...auditFields,
  },
  schemaOptions,
);

schema.index({ machine: 1, planDate: 1, shift: 1, isDeleted: 1 });
schema.index({ order: 1, status: 1 });
export default mongoose.model("ProductionPlan", schema);
