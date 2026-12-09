import express from "express";
import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";
import cookieParser from "cookie-parser";
import pinoHttp from "pino-http";
import { randomUUID } from "node:crypto";
import { env } from "./config/env.js";
import routes from "./routes/index.js";
import { errorHandler, notFound } from "./middlewares/error.middleware.js";
import { requestId } from "./middlewares/requestId.middleware.js";
import logger from "./utils/logger.js";
import mongoose from "mongoose";
const app = express();
app.disable("x-powered-by");
app.use(helmet());
app.use(
  cors({
    origin: (origin, cb) => {
      const allowed = env.CLIENT_ORIGINS.split(",").map((x) => x.trim());
      if (!origin || allowed.includes(origin)) return cb(null, true);
      return cb(new Error("Origin not allowed by CORS"));
    },
    credentials: true,
  }),
);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());
app.use(requestId);
app.use(pinoHttp({ logger, genReqId: (req) => req.id || randomUUID() }));
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: true,
    legacyHeaders: false,
  }),
);
app.get("/api/v1/health", (req, res) =>
  res.json({
    success: true,
    message: "JSA CRM API healthy",
    data: { uptime: process.uptime(), timestamp: new Date() },
  }),
);
app.get("/api/v1/health/ready", async (req, res) => {
  const db = mongoose.connection.readyState === 1;
  res
    .status(db ? 200 : 503)
    .json({
      success: db,
      data: { database: db ? "connected" : "disconnected" },
    });
});
app.use(env.API_PREFIX, routes);
app.use(notFound);
app.use(errorHandler);
export default app;
