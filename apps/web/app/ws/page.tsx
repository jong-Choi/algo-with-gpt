"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";
import { Button } from "@workspace/ui/components/button";

const WS_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

const useSocket = () => {
  const socketRef = useRef<Socket | null>(null);
  const socket = useMemo(() => {
    if (typeof window === "undefined") return null;
    if (!socketRef.current) {
      socketRef.current = io(WS_URL, {
        path: "/ws",
        transports: ["websocket"],
      });
    }
    return socketRef.current;
  }, []);
  useEffect(() => {
    return () => {
      socketRef.current?.close();
      socketRef.current = null;
    };
  }, []);
  return socket;
};

export default function Page() {
  const socket = useSocket();
  const [connected, setConnected] = useState(false);
  const [input, setInput] = useState("");
  const [logs, setLogs] = useState<string[]>([]);

  useEffect(() => {
    if (!socket) return;
    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);
    const onEcho = (data: unknown) =>
      setLogs((l) => [
        `${new Date().toLocaleTimeString()} echo: ${JSON.stringify(data)}`,
        ...l,
      ]);
    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("echo", onEcho);
    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("echo", onEcho);
    };
  }, [socket]);

  const sendEcho = () => {
    if (!socket) return;
    const payload = { text: input || "hello", t: Date.now() };
    socket.emit("echo", payload, (ack: unknown) => {
      setLogs((l) => [
        `${new Date().toLocaleTimeString()} ack: ${JSON.stringify(ack)}`,
        ...l,
      ]);
    });
    setInput("");
  };

  return (
    <div className="flex items-center justify-center min-h-svh p-6">
      <div className="w-full max-w-lg space-y-4">
        <h1 className="text-2xl font-bold">WebSocket Echo</h1>
        <div className="text-sm text-muted-foreground">
          상태:{" "}
          {connected ? (
            <span className="text-green-600">connected</span>
          ) : (
            <span className="text-red-600">disconnected</span>
          )}
        </div>
        <div className="flex gap-2">
          <input
            className="flex-1 rounded border px-3 py-2"
            placeholder="메시지를 입력하세요"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendEcho()}
          />
          <Button size="sm" onClick={sendEcho} disabled={!connected}>
            보내기
          </Button>
        </div>
        <div className="rounded border p-3 h-72 overflow-auto text-sm bg-white/50">
          {logs.length === 0 ? (
            <div className="text-muted-foreground">메시지가 없습니다.</div>
          ) : (
            <ul className="space-y-1">
              {logs.map((line, idx) => (
                <li
                  key={idx}
                  className="font-mono whitespace-pre-wrap break-all"
                >
                  {line}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
