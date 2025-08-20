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
