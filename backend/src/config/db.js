import mongoose from "mongoose";
import { env } from "./env.js";
import logger from "../utils/logger.js";

export async function connectDB() {
  mongoose.set("strictQuery", true);
  mongoose.set("autoIndex", env.NODE_ENV !== "production");
  let attempt = 0;
  while (attempt < 5) {
    try {
      await mongoose.connect(env.MONGODB_URI, {
        serverSelectionTimeoutMS: 10000,
      });
      logger.info("MongoDB connected");
      return;
    } catch (err) {
      attempt += 1;
      logger.error({ attempt, err }, "MongoDB connection failed");
      if (attempt >= 5) throw err;
      await new Promise((resolve) => setTimeout(resolve, attempt * 1500));
    }
  }
}
export async function disconnectDB() {
  await mongoose.disconnect();
}
