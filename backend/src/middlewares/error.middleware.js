import ApiError from "../utils/ApiError.js";
import logger from "../utils/logger.js";
import { isProduction } from "../config/env.js";
export function notFound(req, res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}
export function errorHandler(err, req, res, next) {
  let error = err;
  if (err.name === "ValidationError")
    error = new ApiError(
      400,
      "Database validation failed",
      Object.values(err.errors).map((e) => e.message),
    );
  if (err.code === 11000)
    error = new ApiError(
      409,
      `Duplicate value for ${Object.keys(err.keyValue || {}).join(", ")}`,
    );
  if (err.name === "CastError")
    error = new ApiError(400, "Invalid resource identifier");
  const status = error.statusCode || 500;
  logger.error(
    { err, requestId: req.id, path: req.originalUrl },
    "Request failed",
  );
  res.status(status).json({
    success: false,
    message:
      status === 500 && isProduction ? "Internal server error" : error.message,
    errors: error.errors || [],
    ...(isProduction ? {} : { stack: err.stack }),
  });
}
