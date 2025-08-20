"use client";
// 클라이언트 컴포넌트: a+b 문제를 다중 테스트 케이스로 채점하는 페이지
import { useState } from "react";
import { Button } from "@workspace/ui/components/button";

export default function Page() {
  // 기본 풀이 템플릿(함수 시그니처 고정: solution({ a, b }))
  const [code, setCode] = useState<string>(
    `function solution({ a, b }) {\n  return a + b\n}`
  );

  // 테스트 케이스와 케이스 결과 타입 정의
  type TestCase = {
    name: string;
    input: { a: number; b: number };
    expected: number;
  };
  type CaseResult = {
    name: string;
    input: { a: number; b: number };
    expected: number;
    output?: unknown;
    passed: boolean;
    timeMs: number;
    error?: { type: string; message: string };
  };

  // 공개 테스트 케이스 목록(입력과 기대값)
  const testCases: TestCase[] = [
    { name: "기본 1", input: { a: 1, b: 2 }, expected: 3 },
    { name: "기본 2", input: { a: 2, b: 5 }, expected: 7 },
    { name: "음수 포함", input: { a: -1, b: 4 }, expected: 3 },
    { name: "제로", input: { a: 0, b: 0 }, expected: 0 },
  ];

  const [isRunning, setIsRunning] = useState(false);
  // 채점 요약 상태(케이스별 결과, 통과 수, 총 시간, 요약 에러)
  const [grading, setGrading] = useState<{
    cases: CaseResult[];
    passedCount: number;
    totalTimeMs: number;
    summaryError?: string;
  } | null>(null);

  // 실행 타임아웃 가드(기본 1000ms): 무한루프/지연 방지
  const runWithTimeout = async (
    fn: (arg: unknown) => unknown | Promise<unknown>,
    inputValue: unknown,
    timeoutMs = 1000
  ) => {
    const start = Date.now();
    try {
      const resultPromise = Promise.resolve(fn(inputValue));
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(
          () =>
            reject(
              Object.assign(new Error("시간 초과"), { name: "TimeoutError" })
            ),
          timeoutMs
        )
      );
      const value = await Promise.race([resultPromise, timeoutPromise]);
      return { value, timeMs: Date.now() - start };
    } catch (e: any) {
      const name = e?.name ?? "RuntimeError";
      const message = e?.message ?? String(e);
      return { error: { type: name, message }, timeMs: Date.now() - start };
    }
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsRunning(true);
    setGrading(null);

    try {
      // 사용자 코드에서 solution 함수를 추출(문법 오류는 여기서 throw)
      const getSolution = new Function(
        `${code}; return typeof solution==='function' ? solution : undefined;`
      ) as () => ((arg: unknown) => unknown) | undefined;
      const solution = getSolution();
      if (!solution)
        throw Object.assign(new Error("solution 함수가 없습니다."), {
          name: "RuntimeError",
        });

      const results: CaseResult[] = [];
      let passedCount = 0;
      let totalTimeMs = 0;

      // 각 테스트 케이스를 순차 실행하고 결과를 수집
      for (const tc of testCases) {
        const { value, error, timeMs } = await runWithTimeout(
          solution,
          tc.input,
          1000
        );
        const passed = !error && value === tc.expected;
        if (passed) passedCount += 1;
        totalTimeMs += timeMs;
        results.push({
          name: tc.name,
          input: tc.input,
          expected: tc.expected,
          output: error ? undefined : value,
          passed,
          timeMs,
          error,
        });
      }

      // 요약 상태 갱신
      setGrading({ cases: results, passedCount, totalTimeMs });
    } catch (e: any) {
      const message = e?.message ?? String(e);
      setGrading({
        cases: [],
        passedCount: 0,
        totalTimeMs: 0,
        summaryError: message,
      });
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl p-6">
      <h1 className="text-2xl font-bold mb-4">코딩테스트: a + b</h1>

      <form onSubmit={onSubmit} className="grid gap-4">
        <div className="grid gap-2">
          <label className="text-sm font-medium">코드</label>
          {/* 풀이 코드 입력 영역 */}
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="min-h-40 w-full rounded-md border p-2 font-mono text-sm"
            placeholder={`function solution(n){ return n }`}
          />
        </div>

        <div className="flex items-center gap-2">
          {/* 모든 테스트 케이스 실행 */}
          <Button type="submit" size="sm" disabled={isRunning}>
            {isRunning ? "실행 중..." : "실행"}
          </Button>
        </div>
      </form>

      <div className="mt-6 grid gap-2">
        {/* 채점 결과 카드 렌더링 */}
        {grading?.summaryError && (
          <div className="text-sm text-red-500">
            채점 실패: {grading.summaryError}
          </div>
        )}

        {grading && !grading.summaryError && (
          <div className="grid gap-3">
            <div className="text-sm">
              통과: {grading.passedCount}/{grading.cases.length} (총{" "}
              {grading.totalTimeMs} ms)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {grading.cases.map((cs, idx) => (
                <div key={cs.name} className="rounded-md border p-3 text-xs">
                  <div className="text-sm font-medium mb-2">
                    테스트 {idx + 1}
                  </div>
                  <div>
                    <div className="mb-1">
                      <span className="text-muted-foreground">
                        입력값 &gt;{" "}
                      </span>
                      <span className="font-mono">
                        {JSON.stringify(cs.input)}
                      </span>
                    </div>
                    <div className="mb-1">
                      <span className="text-muted-foreground">
                        기댓값 &gt;{" "}
                      </span>
                      <span className="font-mono">
                        {JSON.stringify(cs.expected)}
                      </span>
                    </div>
                    <div className="mb-1">
                      <span className="text-muted-foreground">
                        출력값 &gt;{" "}
                      </span>
                      <span className="font-mono">
                        {cs.error ? "-" : JSON.stringify(cs.output)}
                      </span>
                    </div>
                    <div className="mb-1">
                      <span className="text-muted-foreground">
                        실행결과 &gt;{" "}
                      </span>
                      <span
                        className={
                          cs.passed ? "text-green-600" : "text-red-600"
                        }
                      >
                        {cs.passed ? "PASS" : "FAIL"}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">time &gt; </span>
                      <span className="font-mono">{cs.timeMs} ms</span>
                    </div>
                    {cs.error && (
                      <div className="mt-2 text-red-600">
                        에러: {cs.error.type} - {cs.error.message}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
