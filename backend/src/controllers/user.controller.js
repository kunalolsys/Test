import * as svc from "../services/user.service.js";
import { success } from "../utils/ApiResponse.js";

export const list = async (req, res) => {
  const out = await svc.listUsers(req.query);
  return success(res, "Users fetched", out.data, 200, out.meta);
};
export const create = async (req, res) => {
  const doc = await svc.createUser(req.body, req);
  return success(res, "Employee created", doc, 201);
};
export const update = async (req, res) => {
  const doc = await svc.updateUser(req.params.id, req.body, req);
  return success(res, "Employee updated", doc);
};
export const remove = async (req, res) => {
  await svc.deleteUser(req.params.id, req);
  return success(res, "Employee removed");
};
