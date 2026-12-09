import mongoose from "mongoose";
import { auditFields, schemaOptions } from "./_base.js";

const schema = new mongoose.Schema(
  {
    code: { type: String, required: true, trim: true, uppercase: true },
    name: { type: String, required: true, trim: true },
    contactPerson: { type: String, trim: true, default: "" },
    phone: { type: String, required: true, trim: true },
    email: { type: String, lowercase: true, trim: true, default: "" },
    gstNumber: { type: String, uppercase: true, trim: true, default: "" },
    address: { type: String, trim: true, default: "" },
    city: { type: String, trim: true, default: "" },
    state: { type: String, trim: true, default: "" },
    paymentTerms: { type: String, trim: true, default: "30 Days" },
    isActive: { type: Boolean, default: true },
    ...auditFields,
  },
  schemaOptions,
);

schema.index({ code: 1 }, { unique: true, partialFilterExpression: { isDeleted: false } });
schema.index({ name: 1, isDeleted: 1 });
export default mongoose.model("Supplier", schema);
