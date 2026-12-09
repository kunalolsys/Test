import { Router } from "express";
import * as c from "../controllers/auth.controller.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const r = Router();
r.post("/login", asyncHandler(c.login));
r.post("/refresh-token", asyncHandler(c.refresh));
r.post("/logout", asyncHandler(c.logout));
r.post("/forgot-password", asyncHandler(c.forgot));
r.post("/reset-password", asyncHandler(c.reset));
r.get("/me", authenticate, asyncHandler(c.me));
r.post("/change-password", authenticate, asyncHandler(c.change));
export default r;
