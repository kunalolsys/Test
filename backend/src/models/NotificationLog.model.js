import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    event: String,
    channel: String,
    recipient: String,
    status: { type: String, enum: ["sent", "failed", "skipped"] },
    error: String,
  },
  { timestamps: true },
);
schema.index({ event: 1, createdAt: -1 });
export default mongoose.model("NotificationLog", schema);
