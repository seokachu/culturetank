# 문화비축기지 v2 — 웹

Next.js 16 (App Router, Cache Components) · Tailwind CSS v4 · shadcn/ui · Prisma 7 · Auth.js v5 · zod

## 처음 실행 (외부 계정 없이)

Docker Desktop이 켜져 있어야 한다. ([ADR-0011](../../docs/adr/0011-local-dev-without-accounts.md))

```bash
cp .env.example .env        # AUTH_SECRET 채우기: npx auth secret
npm install                 # prisma generate 자동 실행
npm run db:up               # Postgres 17 (localhost:5433)
npx prisma migrate deploy
npm run db:seed             # 실제 행사·공지·FAQ + 시험용 문의 + 개발용 계정 2개
npm run dev                 # http://localhost:3000
```

로그인 화면의 **개발용 로그인**에서 "회원으로"(`member@dev.local`) 또는 "관리자로"(`admin@dev.local`)를 누른다. `AUTH_DEV_LOGIN="true"`일 때만 보이고 운영에서는 꺼진다.

## 명령

| 명령 | 내용 |
| --- | --- |
| `npm run lint` / `npx tsc --noEmit` | 린트·타입 검사 |
| `npm test` | Vitest 단위 테스트 (`src/**/*.test.ts`) |
| `npm run build` | 운영 빌드 (DB 필요) |
| `npm run db:migrate` | 스키마 변경 후 마이그레이션 생성 |
| `npm run db:reset` | DB 비우고 마이그레이션·시드 다시 |
| `npm run db:real-data` | 예시 행사·공지·FAQ를 실제 데이터(`prisma/real-data.ts`)로 바꾸기. 회원·문의는 그대로 |
| `npm run db:studio` | Prisma Studio |

## 구조

| 위치 | 내용 |
| --- | --- |
| `prisma/` | 스키마([ERD](../../docs/07-erd.md)), 마이그레이션, 시드 |
| `src/server/services/` | 업무 로직. 서버 컴포넌트와 Route Handler가 같이 쓴다 |
| `src/app/api/` | Route Handler ([API 명세](../../docs/06-api-spec.md)). `handle()`이 Origin 검사·오류 형식을 맡는다 |
| `src/lib/validation.ts` | 화면과 서버가 같이 쓰는 zod 입력 규칙 |
| `src/auth.ts`, `src/proxy.ts` | 로그인 공급자, 로그인 필요한 경로 보호 |
| `src/lib/app-bridge.ts` | iOS 앱(`apps/mobile`)으로 보내는 메시지 |

- 색상·폰트 토큰: `src/app/globals.css` ← [docs/04-design-system.md](../../docs/04-design-system.md)
- v1 보기: `/v1/index.html`, 옛 주소(`/about.html` 등)는 새 주소로 308 이동 ([ADR-0010](../../docs/adr/0010-repo-structure-apps.md))

## 계정을 만든 뒤 채울 환경 변수

`.env.example` 참고: `DATABASE_URL`(Neon), `AUTH_KAKAO_*`·`AUTH_GOOGLE_*`·`AUTH_APPLE_*`, `R2_*`, `NEXT_PUBLIC_KAKAO_MAP_KEY`(도메인 제한), `CRON_SECRET`, `SEOUL_OPEN_API_KEY`([서울 열린데이터광장](https://data.seoul.go.kr) 인증키), `EXPO_ACCESS_TOKEN`, `NEXT_PUBLIC_SITE_URL`.
