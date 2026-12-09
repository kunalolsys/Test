import mongoose from "mongoose";
import { auditFields, schemaOptions } from "./_base.js";

const schema = new mongoose.Schema(
  {
    code: { type: String, required: true, trim: true, uppercase: true },
    name: { type: String, required: true, trim: true },
    hexCode: { type: String, trim: true, default: "#111827" },
    isActive: { type: Boolean, default: true },
    ...auditFields,
  },
  schemaOptions,
);

schema.index({ code: 1 }, { unique: true, partialFilterExpression: { isDeleted: false } });
export default mongoose.model("Colour", schema);
