"use client";
import { useState } from "react";
import { Button } from "@workspace/ui/components/button";
import { useCode } from "@/features/code/hooks/use-code";

export default function Page() {
  const [code, setCode] = useState<string>(`function solution(n){ return n }`);
  const [input, setInput] = useState<string>("3");

  const { run, result, isRunning, error, logs, timeMs } = useCode({
    jsCode: code,
    runner: "function",
    timeoutMs: 1000,
    captureConsole: true,
  });

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsed = (() => {
      try {
        return JSON.parse(input);
      } catch {
        return input;
      }
    })();
    await run(parsed);
  };

  return (
    <div className="mx-auto max-w-4xl p-6">
      <h1 className="text-2xl font-bold mb-4">코드 실행 미리보기</h1>

      <form onSubmit={onSubmit} className="grid gap-4">
        <div className="grid gap-2">
          <label className="text-sm font-medium">코드</label>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="min-h-40 w-full rounded-md border p-2 font-mono text-sm"
            placeholder={`function solution(n){ return n }`}
          />
        </div>

        <div className="grid gap-2">
          <label className="text-sm font-medium">입력(JSON 또는 문자열)</label>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="min-h-20 w-full rounded-md border p-2 font-mono text-sm"
            placeholder={`3`}
          />
        </div>

        <div className="flex items-center gap-2">
          <Button type="submit" size="sm" disabled={isRunning}>
            {isRunning ? "실행 중..." : "실행"}
          </Button>
        </div>
      </form>

      <div className="mt-6 grid gap-2">
        <div className="text-sm text-muted-foreground">
          실행시간: {timeMs ?? "-"} ms
        </div>
        <div className="text-sm">
          결과: <span className="font-mono">{JSON.stringify(result)}</span>
        </div>
        {error && (
          <div className="text-sm text-red-500">
            에러: {error.type} - {error.message}
          </div>
        )}
        {!!logs.length && (
          <div className="text-sm">
            로그:
            <pre className="mt-1 rounded-md border bg-muted p-2 text-xs">
              {logs.join("\n")}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
