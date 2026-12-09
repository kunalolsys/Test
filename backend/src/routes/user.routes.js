import { Router } from "express";
import * as c from "../controllers/user.controller.js";
import { checkPermission } from "../middlewares/rbac.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const r = Router();
r.get("/", checkPermission("users.view"), asyncHandler(c.list));
r.post("/", checkPermission("users.create"), asyncHandler(c.create));
r.put("/:id", checkPermission("users.edit"), asyncHandler(c.update));
r.delete("/:id", checkPermission("users.delete"), asyncHandler(c.remove));
export default r;
