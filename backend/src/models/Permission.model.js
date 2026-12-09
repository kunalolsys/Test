import mongoose from "mongoose";
import { auditFields, schemaOptions } from "./_base.js";
const schema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, lowercase: true },
    ...auditFields,
  },
  schemaOptions,
);
schema.index(
  { name: 1 },
  { unique: true, partialFilterExpression: { isDeleted: false } },
);
export default mongoose.model("Permission", schema);
