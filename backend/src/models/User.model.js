import mongoose from "mongoose";
import { auditFields, schemaOptions } from "./_base.js";

const schema = new mongoose.Schema(
  {
    employeeCode: { type: String, required: true, trim: true },
    role: { type: mongoose.Schema.Types.ObjectId, ref: "Role", required: true },
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, lowercase: true, trim: true },
    phoneNumber: { type: String, default: null, trim: true },
    department: { type: String, default: "Production", trim: true },
    shift: { type: String, enum: ["Day", "Night", "General"], default: "General" },
    password: { type: String, required: true, select: false },
    grantedPermissions: [{ type: String, trim: true }],
    revokedPermissions: [{ type: String, trim: true }],
    isActive: { type: Boolean, default: true },
    emailVerifiedAt: { type: Date, default: null },
    failedLoginAttempts: { type: Number, default: 0 },
    lockUntil: { type: Date, default: null },
    passwordChangedAt: { type: Date, default: null },
    ...auditFields,
  },
  schemaOptions,
);

schema.index({ email: 1 }, { unique: true, partialFilterExpression: { isDeleted: false } });
schema.index({ employeeCode: 1 }, { unique: true, partialFilterExpression: { isDeleted: false } });
schema.index({ role: 1, isDeleted: 1, isActive: 1 });
export default mongoose.model("User", schema);
