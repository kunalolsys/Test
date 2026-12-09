import mongoose from "mongoose";
import { auditFields, schemaOptions } from "./_base.js";

const stockOutItemSchema = new mongoose.Schema(
  {
    material: { type: mongoose.Schema.Types.ObjectId, ref: "RawMaterial", required: true },
    batchNo: { type: String, trim: true, default: "" },
    issuedQty: { type: Number, required: true, min: 0.001 },
    returnedQty: { type: Number, default: 0, min: 0 },
    consumedQty: { type: Number, default: 0, min: 0 },
    rateAtIssue: { type: Number, default: 0 },
  },
  { _id: false },
);

const schema = new mongoose.Schema(
  {
    issueNumber: { type: String, required: true, unique: true, immutable: true },
    jobCard: { type: mongoose.Schema.Types.ObjectId, ref: "JobCard", required: true },
    machine: { type: mongoose.Schema.Types.ObjectId, ref: "Machine", required: true },
    issueDate: { type: Date, default: Date.now },
    items: { type: [stockOutItemSchema], required: true },
    issuedToUser: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    remarks: { type: String, default: "" },
    status: {
      type: String,
      enum: ["Draft", "Submitted", "Posted", "Cancelled", "Reversed"],
      default: "Draft",
    },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    postedAt: { type: Date, default: null },
    reversalReason: { type: String, default: null },
    ...auditFields,
  },
  schemaOptions,
);

schema.index({ jobCard: 1, status: 1 });
schema.index({ machine: 1, issueDate: -1 });
schema.index({ "items.material": 1, status: 1 });
export default mongoose.model("StockOut", schema);
