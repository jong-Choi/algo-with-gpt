## Vitest 환경설정 가이드 (모노레포)

문서 참고: [Next.js Vitest 가이드](https://nextjs.org/docs/app/guides/testing/vitest), [API Testing with Vitest](https://adequatica.medium.com/api-testing-with-vitest-391697942527)

### 1) 패키지 설치

- 프론트엔드(Next.js)와 UI 패키지: `vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/dom vite-tsconfig-paths`
- 백엔드(API)와 공유 패키지: `vitest vite-tsconfig-paths`

### 2) 설정 파일

- `apps/web/vitest.config.mts`
  - `plugins: [vite-tsconfig-paths(), react()]`
  - `test.environment = 'jsdom'`

- `apps/api/vitest.config.mts`, `packages/shared/vitest.config.mts`
  - `plugins: [vite-tsconfig-paths()]`
  - `test.environment = 'node'`

### 3) 스크립트

각 패키지 `package.json`에 다음 추가:

```json
{
  "scripts": {
    "test": "vitest",
    "test:run": "vitest run"
  }
}
```

### 4) 테스트 예시

- 웹: `apps/web/__tests__/utils.test.ts`
- API: `apps/api/src/__tests__/utils.test.ts`
- 공유: `packages/shared/src/__tests__/utils.test.ts`

각 테스트는 `add/sum`, `multiply` 유틸을 검증합니다.

### 5) 실행

모노레포 루트에서:

```bash
pnpm -F web test:run
pnpm -F api test:run
pnpm -F @workspace/shared test:run
```

### 비고

- Next.js 테스트는 `jsdom`과 React Testing Library를 사용합니다.
- 서버/공용 패키지는 Node 환경으로 간단한 유닛 테스트에 집중합니다.
