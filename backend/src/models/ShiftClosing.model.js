import mongoose from "mongoose";
import { auditFields, schemaOptions } from "./_base.js";

const schema = new mongoose.Schema(
  {
    closingNumber: { type: String, required: true, unique: true, immutable: true },
    shiftDate: { type: Date, required: true },
    shiftName: { type: String, enum: ["Day", "Night"], required: true },
    closingSlot: { type: String, default: "Final Shift Close" },
    machine: { type: mongoose.Schema.Types.ObjectId, ref: "Machine", required: true },
    jobCard: { type: mongoose.Schema.Types.ObjectId, ref: "JobCard", required: true },
    actualGoodQty: { type: Number, required: true, min: 0 },
    rejectQty: { type: Number, default: 0, min: 0 },
    balanceQty: { type: Number, default: 0, min: 0 },
    issues: { type: String, default: "" },
    isLate: { type: Boolean, default: false },
    status: { type: String, enum: ["Submitted", "Approved"], default: "Submitted" },
    submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    approvedAt: { type: Date, default: null },
    ...auditFields,
  },
  schemaOptions,
);

schema.index({ shiftDate: -1, shiftName: 1, machine: 1 });
schema.index({ isLate: 1, status: 1 });
export default mongoose.model("ShiftClosing", schema);
