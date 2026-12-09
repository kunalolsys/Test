import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    module: { type: String, required: true },
    entityType: { type: String, required: true },
    entityId: { type: mongoose.Schema.Types.ObjectId, default: null },
    action: { type: String, required: true },
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    performedByName: String,
    performedByEmail: String,
    oldValues: mongoose.Schema.Types.Mixed,
    newValues: mongoose.Schema.Types.Mixed,
    changedFields: [String],
    ipAddress: String,
    userAgent: String,
    requestId: String,
    description: String,
  },
  { timestamps: { createdAt: true, updatedAt: false }, versionKey: false },
);
schema.index({ entityType: 1, entityId: 1, createdAt: -1 });
schema.index({ performedBy: 1, createdAt: -1 });
schema.index({ module: 1, action: 1, createdAt: -1 });
export default mongoose.model("AuditLog", schema);
