import "dotenv/config";
import express from "express";
import { createServer } from "http";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { Server } from "socket.io";

const PORT = Number(process.env.PORT || 4000);
const WEB_URL = process.env.WEB_URL || "http://localhost:3000";

const app = express();
app.set("trust proxy", 1);

app.use(helmet());
app.use(cors({ origin: WEB_URL, credentials: true }));
app.use(express.json());
app.use(morgan("dev"));

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

const httpServer = createServer(app);

const io = new Server(httpServer, {
  path: "/ws",
  cors: { origin: WEB_URL, credentials: true },
});

io.on("connection", (socket) => {
  // 에코: 클라이언트가 보낸 페이로드를 그대로 돌려준다
  socket.on("echo", (payload: unknown, ack?: (data: unknown) => void) => {
    socket.emit("echo", payload);
    if (typeof ack === "function") ack(payload);
  });

  // 기본 message 이벤트도 에코
  socket.on("message", (msg: unknown) => {
    socket.send(msg);
  });
});

httpServer.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(
    `API server listening on http://localhost:${PORT} (ws path: /ws)`
  );
});
