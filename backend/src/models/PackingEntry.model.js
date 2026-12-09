import mongoose from "mongoose";
import { auditFields, schemaOptions } from "./_base.js";

const schema = new mongoose.Schema(
  {
    packNumber: { type: String, required: true, unique: true, immutable: true },
    order: { type: mongoose.Schema.Types.ObjectId, ref: "CustomerOrder", required: true },
    jobCard: { type: mongoose.Schema.Types.ObjectId, ref: "JobCard", required: true },
    packType: { type: String, enum: ["Bag", "Carton", "Bundle", "Loose"], default: "Carton" },
    packedQty: { type: Number, required: true, min: 1 },
    packDate: { type: Date, default: Date.now },
    remarks: { type: String, default: "" },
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

schema.index({ order: 1, status: 1 });
schema.index({ jobCard: 1, status: 1 });
export default mongoose.model("PackingEntry", schema);
