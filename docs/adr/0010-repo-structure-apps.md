# ADR-0010: 레포는 `apps/` 아래에 웹과 앱을 나눠 둔다

- 상태: 확정
- 날짜: 2026-12-15

## 배경

v1은 레포 루트의 HTML 파일과 `v1/` 동결본으로 이루어져 있다([ADR-0001](0001-freeze-v1.md)). v2는 Next.js 웹([ADR-0002](0002-backend-route-handlers-prisma.md))과 Expo iOS 앱([ADR-0008](0008-ios-app-expo.md)) 두 개를 만든다. 루트를 갈아엎지 않고 둘을 같은 레포에서 관리할 구조가 필요하다.

## 선택지

| 선택지 | 장점 | 단점 |
| --- | --- | --- |
| `apps/web`, `apps/mobile` (워크스페이스 도구 없음) | 루트의 v1 파일을 건드리지 않음, 설정이 단순 | 공통 코드 공유는 나중에 따로 정함 |
| 루트를 Next.js 프로젝트로 바꿈 | 폴더가 얕음 | v1 파일과 섞이고, 앱을 넣을 자리가 애매함 |
| Turborepo·pnpm 워크스페이스 | 공통 패키지 공유가 쉬움 | 지금 공유할 코드가 거의 없어 과함 |

## 결정

- 웹은 `apps/web`, 앱은 `apps/mobile`(작성 예정)에 둔다. 각자 `package.json`을 가진다.
- v1 동결본은 루트 `v1/` 하나만 원본으로 둔다. 웹은 `npm run dev`/`build` 전에 `scripts/copy-v1.mjs`로 `public/v1`에 복사해 `/v1/*.html`로 제공하고, 복사본은 커밋하지 않는다.
- 옛 주소(`/about.html` 등)는 `next.config.ts`의 `redirects()`로 새 주소에 308 이동한다([IA 5장](../03-ia.md)).
- Vercel 프로젝트의 Root Directory는 `apps/web`으로 설정한다. 빌드 중 루트 `v1/`을 읽으므로 "Include files outside the root directory"를 켜 둔다.

## 영향

- 공통 코드(타입, API 클라이언트)가 생기면 그때 워크스페이스 도입을 다시 검토한다.
