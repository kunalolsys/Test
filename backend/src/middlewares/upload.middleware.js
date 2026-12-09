import multer from "multer";
import path from "node:path";
import fs from "node:fs";
import { env } from "../config/env.js";
const dir = path.resolve(env.UPLOAD_DIR);
fs.mkdirSync(dir, { recursive: true });
const allowed = new Set([".csv", ".xlsx", ".xls"]);
export const upload = multer({
  storage: multer.diskStorage({
    destination: dir,
    filename: (req, file, cb) =>
      cb(
        null,
        `${Date.now()}-${Math.random().toString(16).slice(2)}${path.extname(file.originalname).toLowerCase()}`,
      ),
  }),
  limits: { fileSize: env.MAX_UPLOAD_MB * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) =>
    allowed.has(path.extname(file.originalname).toLowerCase())
      ? cb(null, true)
      : cb(new Error("Only CSV/XLSX files are allowed")),
});
