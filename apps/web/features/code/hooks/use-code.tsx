import { useCallback, useEffect, useRef, useState } from "react";
import type { RunnerError, UseCodeOptions, UseCodeReturn } from "../types/code";
import { createPreviewWorker, runInWorker } from "../lib/preview-worker";

export function useCode(options: UseCodeOptions): UseCodeReturn {
  const { jsCode } = options;
  const [result, setResult] = useState<unknown>(undefined);
  const [error, setError] = useState<RunnerError | undefined>(undefined);
  const [isRunning, setIsRunning] = useState(false);
  const [timeMs, setTimeMs] = useState<number | undefined>(undefined);
  const [logs, setLogs] = useState<string[]>([]);
  const codeRef = useRef(jsCode);

  const workerRef = useRef<Worker | null>(null);
  const canceledRef = useRef(false);

  const toRunnerError = (
    e: unknown,
    fallback: RunnerError["type"] = "RuntimeError"
  ): RunnerError => {
    const message = (e as any)?.message ?? String(e);
    return { type: fallback, message };
  };

  const runWithFunction = async (code: string, inputValue: unknown) => {
    // Function 러너에서 console 캡처 및 문법/런타임 에러 분류
    const capture = options.captureConsole ?? true;
    const collected: string[] = [];
    const orig = { log: console.log, warn: console.warn, error: console.error };
    if (capture) {
      console.log = (...args: unknown[]) => {
        collected.push(`[log] ${args.map((a) => String(a)).join(" ")}`);
        orig.log.apply(console, args as []);
      };
      console.warn = (...args: unknown[]) => {
        collected.push(`[warn] ${args.map((a) => String(a)).join(" ")}`);
        orig.warn.apply(console, args as []);
      };
      console.error = (...args: unknown[]) => {
        collected.push(`[error] ${args.map((a) => String(a)).join(" ")}`);
        orig.error.apply(console, args as []);
      };
    }

    try {
      // 문법 오류는 여기서 throw → SyntaxError 분류
      const getSolution = new Function(
        `${code}; return typeof solution==='function' ? solution : undefined;`
      ) as () => ((arg: unknown) => unknown) | undefined;
      const solution = getSolution();
      if (!solution) throw new Error("solution 함수가 없습니다.");
      const out = solution(inputValue);
      const value = out instanceof Promise ? await out : out;
      return value;
    } catch (e) {
      const name = (e as any)?.name as string | undefined;
      if (name === "SyntaxError") throw toRunnerError(e, "SyntaxError");
      throw toRunnerError(e, "RuntimeError");
    } finally {
      if (capture) {
        // 실행 종료 후 state에 로그를 반영
        setLogs(collected);
        console.log = orig.log;
        console.warn = orig.warn;
        console.error = orig.error;
      }
    }
  };

  const run = useCallback(
    async (inputValue: unknown) => {
      setIsRunning(true);
      setError(undefined);
      setLogs([]);
      canceledRef.current = false;
      const start = Date.now();

      const runner: "worker" | "function" =
        options.runner ??
        (typeof Worker === "function" && typeof window !== "undefined"
          ? "worker"
          : "function");

      try {
        if (runner === "worker") {
          const worker = createPreviewWorker();
          workerRef.current = worker;
          const event = await runInWorker(
            worker,
            {
              type: "run",
              jsCode: codeRef.current,
              input: inputValue,
              captureConsole: options.captureConsole ?? true,
            },
            options.timeoutMs ?? 1000,
            (level, args) => {
              // 콘솔 로그를 문자열로 단순 저장
              setLogs((prev) => [
                ...prev,
                `[${level}] ${args.map((a) => String(a)).join(" ")}`,
              ]);
            }
          );
          if (canceledRef.current) return; // 취소 시 결과 무시
          if (event.type === "result") {
            setResult(event.value);
            setTimeMs(event.timeMs);
          } else if (event.type === "error") {
            setError(event.error);
          }
        } else {
          const valuePromise = runWithFunction(codeRef.current, inputValue);
          const timeoutMs = options.timeoutMs ?? 1000;
          const timeoutPromise = new Promise<unknown>((_, reject) =>
            setTimeout(
              () =>
                reject({
                  type: "TimeoutError",
                  message: "시간 초과",
                } as RunnerError),
              timeoutMs
            )
          );
          const value = await Promise.race([valuePromise, timeoutPromise]);
          if (canceledRef.current) return;
          setResult(value);
          setTimeMs(Date.now() - start);
        }
      } catch (e) {
        if (canceledRef.current) return;
        const err = toRunnerError(e);
        setError(err);
        setTimeMs(Date.now() - start);
      } finally {
        setIsRunning(false);
        workerRef.current = null;
      }
    },
    [options.runner, options.timeoutMs, options.captureConsole]
  );

  const reset = useCallback(() => {
    setResult(undefined);
    setError(undefined);
    setIsRunning(false);
    setTimeMs(undefined);
    setLogs([]);
  }, []);

  const cancel = useCallback(() => {
    canceledRef.current = true;
    if (workerRef.current) {
      try {
        workerRef.current.terminate();
      } catch {}
      workerRef.current = null;
    }
  }, []);

  const updateCode = useCallback((newCode: string) => {
    codeRef.current = newCode;
  }, []);

  // jsCode 변경을 동기화하고, autoRun이면 initialInput으로 실행한다.
  useEffect(() => {
    codeRef.current = jsCode;
    if (options.autoRun && options.initialInput !== undefined) {
      void run(options.initialInput);
    }
  }, [jsCode, options.autoRun, options.initialInput, run]);

  // 언마운트 시 정리 (cancel은 useCallback으로 고정)
  useEffect(() => {
    return () => {
      cancel();
    };
  }, [cancel]);

  return {
    result,
    error,
    isRunning,
    timeMs,
    logs,
    run,
    reset,
    cancel,
    updateCode,
  };
}
