import ApiError from "../utils/ApiError.js";
import { getPagination, getMeta } from "../utils/pagination.js";
import { escapeRegex } from "../utils/sanitize.js";
import { softDelete, restore } from "../utils/softDelete.js";
import { writeAudit } from "../utils/auditLogger.js";

export function masterService(Model, field, moduleName, baseFilter = {}) {
  return {
    async list(q = {}) {
      const { page, limit, skip } = getPagination(q);
      const f = { isDeleted: false, ...baseFilter };
      if (q.search) {
        f.$and = [
          ...(f.$and || []),
          { [field]: new RegExp(escapeRegex(q.search), "i") },
        ];
      }
      const [data, total] = await Promise.all([
        Model.find(f)
          .sort({ [field]: 1 })
          .skip(skip)
          .limit(limit)
          .lean(),
        Model.countDocuments(f),
      ]);
      return { data, meta: getMeta(page, limit, total) };
    },
    async dropdown() {
      return Model.find({ isDeleted: false, ...baseFilter })
        .select(`${field}`)
        .sort({ [field]: 1 })
        .lean();
    },
    async get(id) {
      const d = await Model.findOne({ _id: id, isDeleted: false });
      if (!d) throw new ApiError(404, `${moduleName} not found`);
      return d;
    },
    async create(data, req) {
      const d = await Model.create({ ...data, createdBy: req.user._id });
      await writeAudit({
        req,
        module: moduleName,
        entityType: Model.modelName,
        entityId: d._id,
        action: "CREATE",
        newValues: d.toObject(),
      });
      return d;
    },
    async update(id, data, req) {
      const old = await this.get(id);
      const d = await Model.findByIdAndUpdate(
        id,
        { $set: { ...data, updatedBy: req.user._id } },
        { new: true, runValidators: true },
      );
      await writeAudit({
        req,
        module: moduleName,
        entityType: Model.modelName,
        entityId: id,
        action: "UPDATE",
        oldValues: old.toObject(),
        newValues: d.toObject(),
      });
      return d;
    },
    async remove(id, req) {
      const d = await softDelete(
        Model,
        id,
        req.user._id,
        req.body?.deletionReason,
      );
      if (!d) throw new ApiError(404, `${moduleName} not found`);
      await writeAudit({
        req,
        module: moduleName,
        entityType: Model.modelName,
        entityId: id,
        action: "DELETE",
      });
      return d;
    },
    async restore(id, req) {
      const d = await restore(Model, id, req.user._id);
      if (!d) throw new ApiError(404, `Deleted ${moduleName} not found`);
      await writeAudit({
        req,
        module: moduleName,
        entityType: Model.modelName,
        entityId: id,
        action: "RESTORE",
      });
      return d;
    },
  };
}
