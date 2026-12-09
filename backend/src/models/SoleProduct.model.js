import mongoose from "mongoose";
import { auditFields, schemaOptions } from "./_base.js";

const bomItemSchema = new mongoose.Schema(
  {
    material: { type: mongoose.Schema.Types.ObjectId, ref: "RawMaterial", required: true },
    qtyPerPair: { type: Number, required: true, min: 0.0001 },
  },
  { _id: false },
);

const schema = new mongoose.Schema(
  {
    code: { type: String, required: true, trim: true, uppercase: true },
    name: { type: String, required: true, trim: true },
    soleType: { type: String, trim: true, default: "EVA Sole" },
    sizeRange: { type: String, trim: true, default: "6-10" },
    finishedStock: { type: Number, default: 0, min: 0 },
    bom: { type: [bomItemSchema], default: [] },
    isActive: { type: Boolean, default: true },
    ...auditFields,
  },
  schemaOptions,
);

schema.index({ code: 1 }, { unique: true, partialFilterExpression: { isDeleted: false } });
schema.index({ name: 1, isDeleted: 1 });
export default mongoose.model("SoleProduct", schema);
