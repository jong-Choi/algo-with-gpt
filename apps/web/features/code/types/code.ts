export type RunnerType = "worker" | "function";

export type RunnerErrorType =
  | "SyntaxError"
  | "RuntimeError"
  | "TimeoutError"
  | "ProtocolError"
  | "InitializationError";

export interface RunnerError {
  type: RunnerErrorType;
  message: string;
  stack?: string;
  cause?: unknown;
}

export interface UseCodeOptions {
  jsCode: string;
  runner?: RunnerType;
  timeoutMs?: number;
  autoRun?: boolean;
  initialInput?: unknown;
  captureConsole?: boolean;
}

export interface UseCodeState {
  result?: unknown;
  error?: RunnerError | undefined;
  isRunning: boolean;
  timeMs?: number;
  logs: string[];
}

export interface UseCodeReturn extends UseCodeState {
  run: (input: unknown) => Promise<void>;
  reset: () => void;
  cancel: () => void;
  updateCode: (newCode: string) => void;
}

// Worker 통신 타입 (브라우저 미리 실행용)
export type WorkerRequest = {
  type: "run";
  jsCode: string;
  input: unknown;
  captureConsole: boolean;
};

export type WorkerResponse =
  | { type: "result"; value: unknown; timeMs: number }
  | { type: "error"; error: RunnerError }
  | { type: "log"; level: "log" | "warn" | "error"; args: unknown[] };
