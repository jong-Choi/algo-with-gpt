<img src="./docs/main-1.png" alt="main" width="300" />

# 프로젝트 소개

- 인공지능과 함께 코딩 문제 풀기
- 프로젝트 시작일 : 2025.08.20

## 초기 기획안

- 백엔드 : 웹소켓 서버 및 DB서버. express 사용
- 프론트엔드 : next.js, Monaco Editor, codemirror 사용

gpt-5-mini 연동하여

1. db 조회 툴콜링
2. 필요한 경우 알고리즘들 chromadb 통해서 리랭킹하도록 추가 확장
3. 정답을 공유할지는 고민해봐야
4. 툴콜링 잘하면 micro-llm로도 곧바로 정답 찾아서 공유하도록 구현 가능할듯

## 초기 설정 (모노레포)

1. `shadcn/ui monorepo template`를 토대로 백엔드 서버까지 확장함

   ```bash
   pnpm dlx shadcn@latest init
   ```

2. vitest로 `백엔드`, `프론트엔드`, `Shared` 설정 완료
3. packages 폴더의 `shared`는 백엔드 프론트 공통. `database`는 백엔드 전용, `ui`는 프론트엔드 전용으로 워크스페이스 설정.
