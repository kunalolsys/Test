import { createServer } from "node:http";
import { Server as SocketIOServer } from "socket.io";
import app from "./src/app.js";
import { connectDB, disconnectDB } from "./src/config/db.js";
import { env } from "./src/config/env.js";
import logger from "./src/utils/logger.js";
import { seedHmqSystem } from "./src/seeders/seed.js";
import { setSocketIO } from "./src/utils/alertEngine.js";

const server = createServer(app);
const allowedOrigins = env.CLIENT_ORIGINS.split(",").map((x) => x.trim());

const io = new SocketIOServer(server, {
  cors: { origin: allowedOrigins, credentials: true },
});

io.on("connection", (socket) => {
  logger.info({ socketId: socket.id }, "Live Alert client connected");
  socket.on("disconnect", () => {
    logger.debug({ socketId: socket.id }, "Client disconnected");
  });
});

setSocketIO(io);

await connectDB();
await seedHmqSystem();

server.listen(env.PORT, () =>
  logger.info({ port: env.PORT }, "HMQ Shoes Venture ERP API & Live Alerts listening"),
);

let shuttingDown = false;
const shutdown = async (signal) => {
  if (shuttingDown) return;
  shuttingDown = true;
  logger.info({ signal }, "Graceful shutdown started");
  server.close(async () => {
    await disconnectDB();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10000).unref();
};
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
