import Model from "../models/Role.model.js";
import { masterService } from "./master.service.js";
import { getPagination, getMeta } from "../utils/pagination.js";
import { escapeRegex } from "../utils/sanitize.js";

const excludeSuperAdmin = { name: { $not: /^super\s*admin$/i } };
const base = masterService(Model, "name", "Role", excludeSuperAdmin);

export default {
  ...base,
  async list(q = {}) {
    const { page, limit, skip } = getPagination(q);
    const f = { isDeleted: false, ...excludeSuperAdmin };
    if (q.search) {
      f.$and = [{ name: new RegExp(escapeRegex(q.search), "i") }];
    }
    const [data, total] = await Promise.all([
      Model.find(f)
        .populate("permissions", "name")
        .sort({ name: 1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Model.countDocuments(f),
    ]);
    return { data, meta: getMeta(page, limit, total) };
  },
};
