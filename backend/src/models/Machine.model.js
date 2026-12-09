import mongoose from "mongoose";
import { auditFields, schemaOptions } from "./_base.js";

const schema = new mongoose.Schema(
  {
    code: { type: String, required: true, trim: true, uppercase: true },
    name: { type: String, required: true, trim: true },
    machineType: { type: String, trim: true, default: "Injection Moulding" },
    capacityPerShift: { type: Number, required: true, min: 1 },
    capacityUnit: { type: String, default: "Pairs" },
    stations: { type: Number, default: 1, min: 1 },
    isActive: { type: Boolean, default: true },
    ...auditFields,
  },
  schemaOptions,
);

schema.index({ code: 1 }, { unique: true, partialFilterExpression: { isDeleted: false } });
schema.index({ isActive: 1, isDeleted: 1 });
export default mongoose.model("Machine", schema);
