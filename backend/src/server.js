import app from "./app.js";
import { config } from "./config.js";
import { pool } from "./db.js";
import http from "http";
import jwt from "jsonwebtoken";
import { Server as SocketIOServer } from "socket.io";
import { setNotificationIO } from "./notificationEngine.js";

async function bootstrap() {
  try {
    await pool.query("SELECT 1");
    const server = http.createServer(app);
    const io = new SocketIOServer(server, {
      cors: {
        origin: ["http://localhost:5173", "http://localhost:5174"],
      },
    });

    io.use((socket, next) => {
      const raw = socket.handshake.auth?.token || socket.handshake.headers.authorization;
      const token = raw?.startsWith("Bearer ") ? raw.slice("Bearer ".length) : raw;

      if (!token) {
        return next(new Error("Missing token"));
      }

      try {
        const payload = jwt.verify(token, config.jwtSecret);
        socket.user = payload;
        return next();
      } catch {
        return next(new Error("Invalid token"));
      }
    });

    io.on("connection", (socket) => {
      const userId = socket.user?.sub;
      if (userId) {
        socket.join(`user:${userId}`);
      }
    });

    setNotificationIO(io);

    server.listen(config.port, () => {
      console.log(`Campaign API running on http://localhost:${config.port}`);
    });
  } catch (error) {
    console.error("Failed to start server", error);
    process.exit(1);
  }
}

bootstrap();
