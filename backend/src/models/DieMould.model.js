import mongoose from "mongoose";
import { auditFields, schemaOptions } from "./_base.js";

const schema = new mongoose.Schema(
  {
    code: { type: String, required: true, trim: true, uppercase: true },
    name: { type: String, required: true, trim: true },
    compatibleProduct: { type: mongoose.Schema.Types.ObjectId, ref: "SoleProduct", required: true },
    compatibleColours: [{ type: mongoose.Schema.Types.ObjectId, ref: "Colour" }],
    compatibleMachines: [{ type: mongoose.Schema.Types.ObjectId, ref: "Machine" }],
    cavityCount: { type: Number, default: 2, min: 1 },
    sizeLabel: { type: String, trim: true, default: "" },
    isStockItem: { type: Boolean, default: false },
    availableQty: { type: Number, default: 1, min: 0 },
    isActive: { type: Boolean, default: true },
    ...auditFields,
  },
  schemaOptions,
);

schema.index({ code: 1 }, { unique: true, partialFilterExpression: { isDeleted: false } });
schema.index({ compatibleProduct: 1, isActive: 1 });
export default mongoose.model("DieMould", schema);
