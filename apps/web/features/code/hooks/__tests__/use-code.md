## useCode 요구사항 및 기술 명세

### 목표

- 문자열 JS 코드에서 `solution(input)`을 안전하게 실행하고, 결과/에러/상태/로그/실행시간을 React 훅 상태로 제공한다.

### 요구사항

- **코드 실행**: 코드 문자열 내 전역 함수 `solution`을 찾아 입력과 함께 실행한다.
- **상태 제공**: `result`, `error`, `isRunning`, `timeMs`, `logs`를 상태로 노출한다.
- **비동기 지원**: `async`/Promise 반환을 지원한다.
- **격리/안전성**: 기본 `Web Worker` 격리 실행, 대안으로 `new Function` 러너 제공.
- **타임아웃**: 지정 시간 내 미완료 시 중단하고 표준화된 에러를 반환한다.
- **로그 캡처**: `console.log` 등 콘솔 호출을 수집해 `logs`로 반환한다.
- **클린업/취소**: 재실행/언마운트 시 작업 중단 및 리소스 해제.
- **자동 실행 옵션**: `autoRun`일 때 코드나 입력 변경 시 자동 실행.
- **직렬화 제약(Worker)**: 입력/결과는 구조화 가능한 데이터 사용 권장.
- **에러 표준화**: 런타임/문법/타임아웃/프로토콜 에러 구분 및 통일된 형태로 제공.

### 타입 정의

```ts
// 러너 종류
export type RunnerType = "worker" | "function";

// 러너 표준 에러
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

// 훅 옵션
export interface UseCodeOptions {
  jsCode: string; // 실행할 코드 문자열
  runner?: RunnerType; // 기본 "worker"
  timeoutMs?: number; // 기본 1000ms
  autoRun?: boolean; // 기본 false
  initialInput?: unknown; // autoRun 시 초기 입력
  captureConsole?: boolean; // 기본 true
}

// 훅 상태
export interface UseCodeState {
  result?: unknown;
  error?: RunnerError | undefined;
  isRunning: boolean;
  timeMs?: number;
  logs: string[]; // console 캡처
}

// 훅 반환
export interface UseCodeReturn extends UseCodeState {
  run: (input: unknown) => Promise<void>;
  reset: () => void; // 상태 초기화
  cancel: () => void; // 진행 중 실행 취소
  updateCode: (newCode: string) => void; // 코드 교체
}
```

### 기술 명세

- **코드 계약**
  - 코드 내에 전역 함수 `function solution(input) { ... }`가 존재해야 한다.
  - 혹은 `export default function solution(input) { ... }` 형태도 허용한다.
- **실행 모델**
  - `runner="function"`: `new Function`으로 동기/비동기 실행. 빠르지만 격리 약함.
  - `runner="worker"`(기본): Blob URL로 워커 스크립트 생성, `postMessage`로 `{ jsCode, input, timeoutMs, captureConsole }` 전달 후 응답 수신.
- **타임아웃**
  - 워커: 타이머 초과 시 `worker.terminate()` 후 `TimeoutError` 반환.
  - 함수 러너: `Promise.race`로 타임아웃. 강제 중단은 불가하므로 경고를 문서화.
- **로그 캡처**
  - 워커: `console.*` 래핑 → `postMessage({ type: "log", level, args })`로 전달, 훅에서 수집.
  - 함수 러너: 실행 전 `console` 임시 래핑 후 복구.
- **에러 처리**
  - 파싱/컴파일 실패는 `SyntaxError`.
  - 실행 중 예외는 `RuntimeError`.
  - 응답 포맷/핸드셰이크 실패는 `ProtocolError`.
  - 모든 에러는 `RunnerError` 형태로 표준화한다.
- **리소스/클린업**
  - 실행 이전에 기존 실행을 `cancel()`로 취소.
  - 언마운트 시 워커 종료/콘솔 원복.
- **자동 실행**
  - `autoRun=true`이면 `jsCode` 또는 `initialInput` 변경 시 `run(initialInput)` 수행.

### 워커 통신 프로토콜

```ts
// 메인 → 워커
type WorkerRequest = {
  type: "run";
  jsCode: string;
  input: unknown;
  captureConsole: boolean;
};

// 워커 → 메인
type WorkerResponse =
  | { type: "result"; value: unknown; timeMs: number }
  | { type: "error"; error: RunnerError }
  | { type: "log"; level: "log" | "warn" | "error"; args: unknown[] };
```

### 기대 동작 예시

```tsx
const { run, result, error, isRunning, timeMs, logs } = useCode({
  jsCode: `function solution(n){ return n * 2 }`,
  runner: "worker",
  timeoutMs: 1000,
  autoRun: false,
});

await run(21);
expect(result).toBe(42);
expect(error).toBeUndefined();
expect(isRunning).toBe(false);
expect(timeMs).toBeGreaterThanOrEqual(0);
```
