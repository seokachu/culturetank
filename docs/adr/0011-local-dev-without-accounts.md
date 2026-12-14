# ADR-0011: 로컬 개발은 Docker Postgres와 개발용 로그인으로 외부 계정 없이 돌린다

- 상태: 확정
- 날짜: 2026-12-15

## 배경

Neon(DB), 카카오·구글·Apple(로그인), Cloudflare R2(파일), Expo(푸시) 계정을 만들기 전에도 API와 화면을 끝까지 만들고 검증해야 한다. 처음에는 `prisma dev`(PGlite 내장 DB)를 썼는데, `next build`가 여러 작업자로 동시에 접속하면 연결이 끊겼다("Server has closed the connection").

## 선택지

| 선택지 | 장점 | 단점 |
| --- | --- | --- |
| `prisma dev` (PGlite) | 설치 없음 | 동시 접속에 약해 빌드가 실패 |
| Docker Postgres 17 | 운영(Neon)과 같은 Postgres, CI 서비스 컨테이너와 같은 설정 | Docker Desktop 필요 |
| 처음부터 Neon 개발 브랜치 | 운영과 완전히 같음 | 계정 필요, 오프라인 개발 불가 |

## 결정

- DB: `docker-compose.yml`의 Postgres 17(포트 5433). `npm run db:up` → `npx prisma migrate deploy` → `npm run db:seed`.
- 로그인: `AUTH_DEV_LOGIN=true`이고 운영 환경이 아닐 때만 Auth.js Credentials 공급자 `dev-login`을 켠다. 로그인 화면에 "회원으로 / 관리자로" 버튼이 생기고, 시드의 `member@dev.local`·`admin@dev.local` 계정으로 들어간다. 소셜 공급자는 환경 변수가 있을 때만 켜진다.
- 파일: `R2_ACCOUNT_ID`가 없으면 `apps/web/.uploads/`에 저장하고 `/api/uploads/local/{key}`로 올리고 내려받는다. 권한 검사·형식 검사는 R2와 같은 코드를 탄다.
- 푸시: `EXPO_ACCESS_TOKEN` 없이도 Expo 푸시 API를 호출할 수 있고, 등록된 기기가 없으면 발송 없이 기록만 남긴다.

## 영향

- `NODE_ENV=production`에서는 `dev-login`이 절대 켜지지 않는다. 운영 환경 변수에 `AUTH_DEV_LOGIN`을 넣지 않는다.
- 계정을 만든 뒤에는 환경 변수만 채우면 같은 코드가 외부 서비스로 바뀐다(`.env.example` 참고).
- CI(GitHub Actions)도 같은 Postgres 서비스 컨테이너로 마이그레이션·시드·빌드를 검증한다.
