import ApiError from "../utils/ApiError.js";
export const validate =
  (schema, target = "body") =>
  (req, res, next) => {
    const parsed = schema.safeParse(req[target]);
    if (!parsed.success)
      return next(
        new ApiError(
          400,
          "Validation failed",
          parsed.error.issues.map((i) => ({
            path: i.path.join("."),
            message: i.message,
          })),
        ),
      );
    req[target] = parsed.data;
    next();
  };
