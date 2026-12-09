import mongoose from "mongoose";
import { auditFields, schemaOptions } from "./_base.js";

const schema = new mongoose.Schema(
  {
    dispatchNumber: { type: String, required: true, unique: true, immutable: true },
    order: { type: mongoose.Schema.Types.ObjectId, ref: "CustomerOrder", required: true },
    customerName: { type: String, required: true, trim: true },
    dispatchDate: { type: Date, default: Date.now },
    dispatchedQty: { type: Number, required: true, min: 1 },
    vehicleNumber: { type: String, trim: true, default: "" },
    transporterName: { type: String, trim: true, default: "" },
    lrNumber: { type: String, trim: true, default: "" },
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
schema.index({ dispatchDate: -1, status: 1 });
export default mongoose.model("Dispatch", schema);
