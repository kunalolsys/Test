import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    filename: String,
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    totalRows: Number,
    insertedCount: Number,
    skippedCount: Number,
    failedCount: Number,
    errors: [mongoose.Schema.Types.Mixed],
    status: String,
  },
  { timestamps: true },
);
schema.index({ uploadedBy: 1, createdAt: -1 });
export default mongoose.model("ImportHistory", schema);
