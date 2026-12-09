import mongoose from "mongoose";
import { auditFields, schemaOptions } from "./_base.js";

const schema = new mongoose.Schema(
  {
    jobCardNumber: { type: String, required: true, unique: true, immutable: true },
    productionPlan: { type: mongoose.Schema.Types.ObjectId, ref: "ProductionPlan", required: true },
    order: { type: mongoose.Schema.Types.ObjectId, ref: "CustomerOrder", required: true },
    machine: { type: mongoose.Schema.Types.ObjectId, ref: "Machine", required: true },
    dieMould: { type: mongoose.Schema.Types.ObjectId, ref: "DieMould", required: true },
    operator: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    jobDate: { type: Date, default: Date.now },
    shift: { type: String, enum: ["Day", "Night"], required: true },
    targetQty: { type: Number, required: true, min: 1 },
    goodQty: { type: Number, default: 0, min: 0 },
    rejectQty: { type: Number, default: 0, min: 0 },
    wastageQty: { type: Number, default: 0, min: 0 },
    wastageReason: { type: String, default: "" },
    status: {
      type: String,
      enum: ["Open", "In-Progress", "Shift-Closed", "Posted", "Cancelled"],
      default: "Open",
    },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    postedAt: { type: Date, default: null },
    ...auditFields,
  },
  schemaOptions,
);

schema.index({ machine: 1, jobDate: -1, shift: 1 });
schema.index({ order: 1, status: 1 });
schema.index({ status: 1, createdAt: -1 });
export default mongoose.model("JobCard", schema);
