# 04. 디자인 시스템

- 상태: 작성 전
- 최종 수정일:
- 관련 문서: [01 현황 분석](01-as-is.md), [ADR-0004](adr/0004-keep-v1-design-concept.md)

## 1. 디자인 방향

| 항목 | v1 | v2 |
| --- | --- | --- |
| 콘셉트 키워드 | 어두운 핑크, 둥글둥글한 느낌 | 유지 ([ADR-0004](adr/0004-keep-v1-design-concept.md)) |
| 참고 사이트(벤치마킹) | 인천의 공원, 서울의 공원 |  |
| 무드보드 | - | `assets/moodboard/` |

## 2. 토큰

### 색

| 토큰 | 값 | 용도 | v1 값 |
| --- | --- | --- | --- |
| `--color-primary` |  | 주요 버튼, 강조 | #AC0B3D |
| `--color-secondary` |  | 보조 강조 | #BD7070 |
| `--color-bg` |  | 페이지 배경 | #FFFFFF |
| `--color-bg-subtle` |  | 콘텐츠 배경 | #FFF8E0 |
| `--color-text` |  | 본문 | #333333 |
| `--color-text-muted` |  | 보조 텍스트 | #999999 |
| `--color-border` |  | 구분선 | #EEEEEE |

<!-- 텍스트와 배경의 명도 대비 4.5:1 이상인지 확인 -->

### 글꼴

| 토큰 | 서체 | 크기 / 줄 높이 / 굵기 | 용도 |
| --- | --- | --- | --- |
| `--font-display` |  |  | 큰 제목 |
| `--font-heading` |  |  | 섹션 제목 |
| `--font-body` |  |  | 본문 |
| `--font-caption` |  |  | 날짜, 보조 정보 |

### 간격·모서리·그림자·브레이크포인트

| 토큰 | 값 |
| --- | --- |
| `--space-*` | 4, 8, 12, 16, 24, 32, 48, 64 |
| `--radius-*` |  |
| `--shadow-*` |  |
| 브레이크포인트 | 모바일 ~767 / 태블릿 768~1023 / 데스크톱 1024~ |

## 3. 컴포넌트

| 컴포넌트 | 변형(variant) | 상태 | 접근성 체크 |
| --- | --- | --- | --- |
| Button | primary, secondary, ghost | default, hover, focus, disabled, loading | 키보드 포커스 표시 |
| Header |  |  |  |
| Card |  |  |  |
| Slider |  |  | 자동 재생 정지 버튼 |
| Accordion (FAQ) |  |  | `aria-expanded` |
| Pagination |  |  |  |
| Form 요소 |  | error, success | 라벨 연결, 에러 안내 |
