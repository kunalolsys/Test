import Counter from "../models/Counter.model.js";

export async function nextCode(counterId, prefix, pad = 4) {
  const c = await Counter.findOneAndUpdate(
    { _id: counterId },
    { $inc: { seq: 1 } },
    { upsert: true, new: true },
  );
  const year = new Date().getFullYear().toString().slice(-2);
  return `${prefix}-${year}-${String(c.seq).padStart(pad, "0")}`;
}
