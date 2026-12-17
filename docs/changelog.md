# 변경 이력

형식: 날짜 · 버전 · 변경 내용 (최신이 위)

## 2026-12-17

- 메인 화면에 전용 팝 테마 적용: 뚜껑이 열리는 탱크, 흐르는 띠, 원색 카드, 모든 화면 공통 노란 푸터 ([ADR-0013](adr/0013-pop-home.md))
- 공개 화면 재디자인: 첫 화면 탱크 지도, 행사 한 줄 목록, 같은 메뉴 이동 링크 ([ADR-0012](adr/0012-tank-map-redesign.md))
- 재디자인 때 바꿨던 글꼴·색·모서리를 원래 디자인 시스템(Jua + Pretendard, 크림색 구역, 8·16·24px)으로 되돌림
- 사진과 맞지 않던 공원전경 설명을 사진 내용대로 고침

## 2026-12-15

- 기획 문서 초안: PRD, IA, 디자인 시스템, 기능명세서, API 명세, ERD, ADR 0002~0010
- 와이어프레임(모바일·데스크톱·관리자)과 HTML 디자인 시안, Figma 디자인 시스템 1차
- 웹 개발 시작: `apps/web` (Next.js 16 + Tailwind v4 + shadcn/ui), 색상 토큰·다크 모드·폰트(Pretendard, Jua), 공통 헤더·푸터·하단 탭, 메인 화면(샘플 데이터), 옛 주소 308 이동 ([ADR-0010](adr/0010-repo-structure-apps.md))
- 전체 화면 퍼블리싱(샘플 데이터): 공개 18개, 회원 6개, 관리자 5개 화면 (SCR-001~093). 로그인·저장은 화면 흐름만 동작, API 연결 전
- 백엔드 연결(외부 계정 없이): Prisma 스키마·첫 마이그레이션·시드, Auth.js(개발용 로그인), API 명세의 Route Handler 전부, 모든 화면을 DB로 전환 ([ADR-0011](adr/0011-local-dev-without-accounts.md))
- 파일 올리기(로컬 저장소, 형식 검사), 푸시 발송·예약 작업(Vercel Cron) 코드, 카카오맵(키 있을 때만), sitemap·robots·manifest
- 단위 테스트(Vitest 14개), GitHub Actions CI, iOS 앱 뼈대 `apps/mobile` (Expo: 탭 바·웹뷰·오프라인·푸시·지도 앱 연결)

## 2026-12-13

- v1을 `v1-legacy` 태그와 `/v1/` 폴더로 동결 ([ADR-0001](adr/0001-freeze-v1.md))
- v1 ↔ 최신 버전 전환 버튼 추가
- `docs/` 문서 구조 생성, 현황 분석 완료

## 2021 · v1

- 서울의 공원 문화비축기지 페이지 리뉴얼 (HTML·CSS·JS, 11개 페이지)
