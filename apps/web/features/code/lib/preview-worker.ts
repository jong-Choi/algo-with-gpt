// Web Worker에서 사용자 코드를 실행하기 위한 유틸(스캐폴드)
import type { RunnerError, WorkerRequest, WorkerResponse } from "../types/code";

export type WorkerMessage = WorkerRequest;
export type WorkerEvent = WorkerResponse;

function createWorkerBlobUrl() {
  // 문자열 리터럴 파싱 문제를 피하기 위해 라인 배열로 생성
  const source = [
    "self.onmessage = async (e) => {",
    "  const { jsCode, input, captureConsole } = e.data || {};",
    "  const send = (msg) => self.postMessage(msg);",
    "",
    "  const orig = { log: console.log, warn: console.warn, error: console.error };",
    "  if (captureConsole) {",
    "    console.log = (...args) => send({ type: 'log', level: 'log', args });",
    "    console.warn = (...args) => send({ type: 'log', level: 'warn', args });",
    "    console.error = (...args) => send({ type: 'log', level: 'error', args });",
    "  }",
    "",
    "  const start = Date.now();",
    "  try {",
    "    const getSolution = new Function(jsCode + '; return typeof solution===\\'function\\' ? solution : undefined;');",
    "    const solution = getSolution();",
    "    if (!solution) throw new Error('solution 함수가 없습니다.');",
    "",
    "    const val = solution(input);",
    "    const value = val instanceof Promise ? await val : val;",
    "",
    "    send({ type: 'result', value, timeMs: Date.now() - start });",
    "  } catch (err) {",
    "    const message = (err && err.message) ? err.message : String(err);",
    "    send({ type: 'error', error: { type: 'RuntimeError', message } });",
    "  } finally {",
    "    if (captureConsole) Object.assign(console, orig);",
    "  }",
    "};",
  ].join("\n");

  const blob = new Blob([source], { type: "text/javascript" });
  return URL.createObjectURL(blob);
}

export function createPreviewWorker() {
  const url = createWorkerBlobUrl();
  const worker = new Worker(url, { name: "useCode-preview" });
  URL.revokeObjectURL(url);
  return worker;
}

export function runInWorker(
  worker: Worker,
  msg: WorkerMessage,
  timeoutMs = 1000,
  onLog?: (level: "log" | "warn" | "error", args: unknown[]) => void
): Promise<WorkerEvent> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      try {
        worker.terminate();
      } catch {}
      reject({ type: "TimeoutError", message: "시간 초과" } as RunnerError);
    }, timeoutMs);

    worker.onmessage = (ev: MessageEvent<WorkerEvent>) => {
      const data = ev.data;
      if (!data) return;
      if (data.type === "result" || data.type === "error") {
        clearTimeout(timer);
        worker.terminate();
        resolve(data);
      } else if (data.type === "log") {
        if (onLog) onLog(data.level, data.args);
      }
    };

    worker.postMessage(msg satisfies WorkerMessage);
  });
}
