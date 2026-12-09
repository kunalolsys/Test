import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { env } from "../config/env.js";
export const hashPassword = (password) =>
  bcrypt.hash(password, env.BCRYPT_ROUNDS);
export const comparePassword = (password, hash) =>
  bcrypt.compare(password, hash);
export const randomToken = () => crypto.randomBytes(32).toString("hex");
export const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");
