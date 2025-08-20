import { useCallback, useEffect, useRef, useState } from "react";
import type { UseCodeOptions, UseCodeReturn } from "../types/code";

export function useCode(options: UseCodeOptions): UseCodeReturn {
  const { jsCode } = options;
  const [result, setResult] = useState<unknown>(undefined);
  const [error, setError] = useState<undefined>(undefined);
  const [isRunning, setIsRunning] = useState(false);
  const [timeMs, setTimeMs] = useState<number | undefined>(undefined);
  const [logs, setLogs] = useState<string[]>([]);
  const codeRef = useRef(jsCode);

  const run = useCallback(async (input: unknown) => {
    setIsRunning(true);
    setError(undefined);
    const start = Date.now();
    // 하드코딩: 항상 입력 값을 그대로 결과로 반환
    await Promise.resolve();
    setResult(input);
    setTimeMs(Date.now() - start);
    setIsRunning(false);
  }, []);

  const reset = useCallback(() => {
    setResult(undefined);
    setError(undefined);
    setIsRunning(false);
    setTimeMs(undefined);
    setLogs([]);
  }, []);

  const cancel = useCallback(() => {
    // 하드코딩 단계: 취소 로직은 없음
  }, []);

  const updateCode = useCallback((newCode: string) => {
    codeRef.current = newCode;
  }, []);

  // 한국어 주석(하드코딩): autoRun + initialInput이 있으면 마운트 시 1회 자동 실행
  useEffect(() => {
    if (options.autoRun && options.initialInput !== undefined) {
      // eslint-disable-next-line @typescript-eslint/no-floating-promises
      (async () => {
        setIsRunning(true);
        const start = Date.now();
        await Promise.resolve();
        setResult(options.initialInput);
        setTimeMs(Date.now() - start);
        setIsRunning(false);
      })();
    }
    // 하드코딩 단계에서는 마운트 시점에만 검사
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
