import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export const signAccessToken = (payloadOrUser) => {
  const sub = String(
    payloadOrUser?._id || payloadOrUser?.sub || payloadOrUser?.id || "",
  );
  const role = payloadOrUser?.role?.name || payloadOrUser?.role || "";
  return jwt.sign({ sub, role }, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES,
    issuer: env.JWT_ISSUER,
    audience: env.JWT_AUDIENCE,
  });
};

export const signRefreshToken = (payloadOrUser, sessionId) => {
  const sub = String(
    payloadOrUser?._id || payloadOrUser?.sub || payloadOrUser?.id || "",
  );
  return jwt.sign(
    { sub, ...(sessionId ? { sid: sessionId } : {}) },
    env.JWT_REFRESH_SECRET,
    {
      expiresIn: `${env.JWT_REFRESH_DAYS}d`,
      issuer: env.JWT_ISSUER,
      audience: env.JWT_AUDIENCE,
    },
  );
};

export const verifyAccessToken = (token) =>
  jwt.verify(token, env.JWT_ACCESS_SECRET, {
    issuer: env.JWT_ISSUER,
    audience: env.JWT_AUDIENCE,
  });

export const verifyRefreshToken = (token) =>
  jwt.verify(token, env.JWT_REFRESH_SECRET, {
    issuer: env.JWT_ISSUER,
    audience: env.JWT_AUDIENCE,
  });
