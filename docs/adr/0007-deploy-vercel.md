# ADR-0007: 웹 배포는 Vercel로 한다

- 상태: 확정
- 날짜: 2026-12-15

## 배경

Next.js(App Router) 웹과 Route Handler 백엔드를 배포할 곳, 그리고 푸시 알림·파일 정리 예약 작업을 돌릴 곳이 필요하다.

## 선택지

| 선택지 | 장점 | 단점 |
| --- | --- | --- |
| Vercel | Next.js 제작사, 설정 거의 없음, PR마다 미리보기 주소, Cron 기능 | 서버리스 제한(요청 본문 4.5MB, 실행 시간), 무료 플랜은 비상업용 |
| Cloudflare / Netlify | 저렴, R2와 같은 회사(Cloudflare) | Next.js 일부 기능 지원이 늦거나 설정이 더 필요 |
| 직접 서버(EC2 등) | 제약 없음 | 서버 관리·보안·배포 자동화를 모두 직접 해야 함 |

## 결정

Vercel에 배포한다.

- 예약 작업: Vercel Cron으로 `/api/cron/event-reminders`(매일 10:00 KST = 01:00 UTC), `/api/cron/cleanup-uploads`(매일)를 호출한다. 하루 1번이라 무료 플랜 범위다.
- 파일은 서버를 거치지 않고 R2로 바로 올리므로 4.5MB 제한에 걸리지 않는다([ADR-0006](0006-file-storage-r2.md)).
- DB(Neon)는 Vercel과 같은 지역(예: 도쿄 또는 서울에 가까운 지역)으로 맞춘다. `[확인 필요]`

## 영향

- 개인 포트폴리오(비상업)라 무료 플랜(Hobby)으로 시작한다.
- 환경 변수는 Vercel 프로젝트 설정에서 Production / Preview를 나눠 관리한다.
- 미리보기 배포에서는 소셜 로그인 콜백 주소가 달라지므로 로그인 테스트는 고정 주소에서 한다.
