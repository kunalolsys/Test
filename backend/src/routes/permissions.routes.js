import { Router } from "express";
import service from "../services/permissions.service.js";
import { makeMasterController } from "../controllers/master.controller.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { checkPermission } from "../middlewares/rbac.middleware.js";
const r = Router();
const c = makeMasterController(service, "Permission");
r.get(
  "/dropdown",
  checkPermission("permission-list"),
  asyncHandler(c.dropdown),
);
r.get("/", checkPermission("permission-list"), asyncHandler(c.list));
r.post("/", checkPermission("permission-create"), asyncHandler(c.create));
r.get("/:id", checkPermission("permission-list"), asyncHandler(c.get));
r.put("/:id", checkPermission("permission-edit"), asyncHandler(c.update));
r.delete("/:id", checkPermission("permission-delete"), asyncHandler(c.remove));
r.patch(
  "/:id/restore",
  checkPermission("permission-edit"),
  asyncHandler(c.restore),
);
export default r;
