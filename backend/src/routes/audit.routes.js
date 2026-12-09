import { Router } from "express";
import * as c from "../controllers/audit.controller.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { checkPermission } from "../middlewares/rbac.middleware.js";
const r = Router();
r.get("/", checkPermission("audit-list"), asyncHandler(c.list));
r.get("/user/:userId", checkPermission("audit-list"), asyncHandler(c.user));
r.get(
  "/:entityType/:entityId",
  checkPermission("audit-list"),
  asyncHandler(c.entity),
);
export default r;
