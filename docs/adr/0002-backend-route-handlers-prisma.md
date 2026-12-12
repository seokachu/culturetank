# ADR-0002: 백엔드는 Supabase 대신 Next.js Route Handlers와 Prisma로 만든다

- 상태: 확정
- 날짜: 2026-12-13

## 배경

공지·행사·FAQ·문의 기능에 백엔드가 필요하다. 이전 포트폴리오 5개가 모두 Supabase를 썼다.

## 선택지

| 선택지 | 장점 | 단점 |
| --- | --- | --- |
| Supabase | DB·인증·스토리지를 바로 사용, 빠름 | 기존 포트폴리오와 차별점이 없음 |
| Route Handlers + Prisma + PostgreSQL | API 설계·검증·에러 처리를 직접 보여줄 수 있음 | 작업량이 2~3배, 처음 해보는 영역 |

## 결정

Next.js Route Handlers와 Prisma를 쓰고, DB는 관리형 PostgreSQL(예: Neon)을 쓴다.
처음 해보는 백엔드라서 공지·FAQ 조회 → 문의 등록 → 로그인 → 관리자 권한 순서로 하나씩 붙인다.

## 영향

- API 명세([06](../06-api-spec.md))와 ERD([07](../07-erd.md))를 직접 관리해야 한다.
- 파일 업로드 저장소는 따로 정해야 한다(열린 질문).
