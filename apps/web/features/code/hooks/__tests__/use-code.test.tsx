import { describe, expect, test } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import { useCode } from "../use-code";

// useCode라는 훅을 테스트한다.
const code = `function solution(n) { return n; }`;
const input = 3;

describe("useCode", () => {
  test("코드를 input과 함께 실행하고 결과를 반환한다", async () => {
    const { result } = renderHook(() => useCode({ jsCode: code }));

    await act(async () => {
      await result.current.run(input);
    });

    expect(result.current.result).toBe(3);
    expect(result.current.error).toBeUndefined();
    expect(result.current.isRunning).toBe(false);
  });

  test("autoRun=true + initialInput 제공 시 자동 실행되어 결과가 설정된다", async () => {
    const { result } = renderHook(() =>
      useCode({ jsCode: code, autoRun: true, initialInput: input })
    );

    await waitFor(() => {
      expect(result.current.result).toBe(3);
      expect(result.current.isRunning).toBe(false);
    });
  });

  test("autoRun=true라도 initialInput이 없으면 자동 실행하지 않는다", async () => {
    const { result } = renderHook(() =>
      useCode({ jsCode: code, autoRun: true })
    );

    // 자동 실행이 없으므로 초기 상태 유지
    expect(result.current.result).toBeUndefined();
    expect(result.current.isRunning).toBe(false);

    // 수동 실행 시 정상 동작
    await act(async () => {
      await result.current.run(input);
    });
    expect(result.current.result).toBe(3);
  });

  test("초기 상태는 비어있다", () => {
    const { result } = renderHook(() => useCode({ jsCode: code }));
    expect(result.current.result).toBeUndefined();
    expect(result.current.error).toBeUndefined();
    expect(result.current.isRunning).toBe(false);
    expect(result.current.timeMs).toBeUndefined();
    expect(Array.isArray(result.current.logs)).toBe(true);
    expect(result.current.logs.length).toBe(0);
  });

  test("reset은 상태를 초기화한다", async () => {
    const { result } = renderHook(() => useCode({ jsCode: code }));

    await act(async () => {
      await result.current.run(input);
    });
    expect(result.current.result).toBe(3);

    act(() => {
      result.current.reset();
    });

    expect(result.current.result).toBeUndefined();
    expect(result.current.error).toBeUndefined();
    expect(result.current.isRunning).toBe(false);
    expect(result.current.timeMs).toBeUndefined();
    expect(result.current.logs.length).toBe(0);
  });

  test("timeMs는 실행 후 숫자로 설정된다", async () => {
    const { result } = renderHook(() => useCode({ jsCode: code }));
    await act(async () => {
      await result.current.run(input);
    });
    expect(typeof result.current.timeMs === "number").toBe(true);
    expect((result.current.timeMs as number) >= 0).toBe(true);
  });

  test("updateCode와 cancel은 에러 없이 동작한다", async () => {
    const { result } = renderHook(() => useCode({ jsCode: code }));

    act(() => {
      result.current.updateCode(`function solution(n){ return n + 1 }`);
      result.current.cancel();
    });

    await act(async () => {
      await result.current.run(input);
    });

    // 실제 로직: updateCode로 n+1로 바뀌었으므로 결과는 4여야 한다
    expect(result.current.result).toBe(4);
  });
});
