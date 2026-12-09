import { success } from "../utils/ApiResponse.js";

export const makeMasterController = (service, label) => ({
  list: async (req, res) => {
    const r = await service.list(req.query);
    return success(res, `${label} fetched`, r.data, 200, r.meta);
  },
  dropdown: async (req, res) =>
    success(res, `${label} dropdown fetched`, await service.dropdown()),
  get: async (req, res) =>
    success(res, `${label} fetched`, await service.get(req.params.id)),
  create: async (req, res) =>
    success(res, `${label} created`, await service.create(req.body, req), 201),
  update: async (req, res) =>
    success(
      res,
      `${label} updated`,
      await service.update(req.params.id, req.body, req),
    ),
  remove: async (req, res) =>
    success(
      res,
      `${label} soft deleted`,
      await service.remove(req.params.id, req),
    ),
  restore: async (req, res) =>
    success(
      res,
      `${label} restored`,
      await service.restore(req.params.id, req),
    ),
});
