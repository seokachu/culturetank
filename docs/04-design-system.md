# 04. 디자인 시스템

- 상태: 초안
- 최종 수정일: 2026-12-17
- Figma: [문화비축기지 v2 디자인](https://www.figma.com/design/wGivc0ethx988cCP2IDtSM) (변수·글자 스타일·컴포넌트·화면 1차)
- 관련 문서: [01 현황 분석](01-as-is.md), [03 IA](03-ia.md), [ADR-0004](adr/0004-keep-v1-design-concept.md), [ADR-0012](adr/0012-tank-map-redesign.md), [ADR-0013](adr/0013-pop-home.md)

> 메인 화면은 예외로 전용 팝 테마(Black Han Sans, 굵은 테두리, 원색 면)를 쓰고, 알약형 헤더와 노란 푸터는 모든 화면에 공통입니다. 값은 ADR-0013과 `home.css`에 있고, 아래 내용은 나머지 모든 화면의 기준입니다.
>
> v1 CSS(`css/*.css`)에서 실제로 쓴 값을 뽑아 출발점으로 삼았습니다. `[확인 필요]`는 제안 값입니다.
> 명도 대비는 WCAG 2.1 공식으로 계산했고, 본문 글자는 4.5:1, 큰 글자(24px 이상 또는 18.66px 이상 굵게)와 아이콘은 3:1이 기준입니다.

## 1. 디자인 방향

| 항목 | v1 | v2 |
| --- | --- | --- |
| 콘셉트 키워드 | 어두운 핑크, 둥글둥글한 느낌 | 유지 ([ADR-0004](adr/0004-keep-v1-design-concept.md)) |
| 다듬는 점 | - | 다크 모드 추가, 값을 토큰으로 묶기, 명도 대비 맞추기, 글꼴 3종 → 2종, 아이콘 2종 → 1종, 모바일 레이아웃 |
| 참고 사이트(벤치마킹) | 인천의 공원, 서울의 공원 | v1과 같음 + 공공기관 앱 하단 탭 바 사례 `[확인 필요]` |
| 무드보드 | - | `docs/assets/moodboard/` |

## 2. v1 진단 (CSS에서 뽑은 값)

| 항목 | v1 실제 사용 | 문제 |
| --- | --- | --- |
| 색 | 고유 색 20개 이상. 많이 쓴 순서: `#BD7070`(41회), `#FFF`(24), `#999`(23), `#333`(19), `#AC0B3D`(13), `#CCC`(12) | 가장 많이 쓴 `#BD7070`이 흰 배경에서 3.67:1, `#999`는 2.85:1로 본문 글자 기준(4.5:1) 미달 |
| 글꼴 | Jua, Titillium Web, Noto Sans KR | 역할 구분 없이 섞여 있음 |
| 글자 크기 | 12~54px 사이 15가지 | 단계 규칙이 없음 |
| 모서리 | 3, 5, 8, 15, 25, 162px, 50% | 15px가 주로 쓰였고 나머지는 제각각 |
| 그림자 | 3가지 | 쓰임새 기준 없음 |
| 아이콘 | Font Awesome 5 + Material Icons | 두 세트를 함께 불러와 무겁고 모양이 섞임 |
| 버스 노선 색 | 파랑 `#344CFF`, 초록 `#00B021`, 빨강 `#FF0012` | 초록·빨강 글자가 대비 미달 |

## 3. 토큰

### 3-1. 색

| 토큰 | v2 값 | 용도 | v1 값 | 흰 배경 대비 |
| --- | --- | --- | --- | --- |
| `--color-primary` | `#AC0B3D` | 주요 버튼, 링크, 강조 | `#AC0B3D` | 7.32:1 (그대로) |
| `--color-primary-strong` | `#8A0931` | primary hover·눌림 | - | 9.70:1 |
| `--color-primary-subtle` | `#FCEFF3` | 선택된 메뉴·태그 배경 | - | 배경용 |
| `--color-secondary` | `#BD7070` | 장식, 큰 제목, 테두리, 아이콘 | `#BD7070` | 3.67:1 (큰 글자·아이콘만) |
| `--color-secondary-text` | `#A35A5A` `[확인 필요]` | secondary 색으로 쓰는 본문 크기 글자 | `#BD7070` | 5.04:1 |
| `--color-bg` | `#FFFFFF` | 페이지 배경 | `#FFFFFF` | - |
| `--color-bg-subtle` | `#FFF8E0` | 콘텐츠 구역 배경(크림색) | `#FFF8E0` | - |
| `--color-bg-muted` | `#F4F4F4` | 표 머리, 비활성 영역 | `#F4F4F4` | - |
| `--color-text` | `#333333` | 본문 | `#333333` | 12.63:1 |
| `--color-text-muted` | `#6B6B6B` | 날짜, 보조 설명 | `#999999` | 5.33:1 (v1은 2.85:1) |
| `--color-border` | `#EEEEEE` | 카드·구분선 | `#EEEEEE` | 장식용 |
| `--color-border-strong` | `#CCCCCC` | 표 테두리 | `#CCCCCC` | 장식용 |
| `--color-input-border` | `#8C8C8C` | 입력칸 테두리 | - | 3.36:1 (폼 테두리는 3:1 필요) |
| `--color-error` | `#C62828` | 에러 메시지, 필수 표시 | `#FF0012` | 5.62:1 |
| `--color-success` | `#2E7D32` | 완료 메시지 | - | 5.13:1 |
| `--color-focus` | `#AC0B3D` 2px 외곽선 + 2px 간격 | 키보드 포커스 표시 | 없음 | - |

버스 노선 색(오시는길 화면 전용)

| 토큰 | v2 값 | v1 값 | 흰 배경 대비 |
| --- | --- | --- | --- |
| `--color-bus-blue` | `#344CFF` | `#344CFF` | 5.80:1 (그대로) |
| `--color-bus-green` | `#1A7F37` | `#00B021` | 5.08:1 |
| `--color-bus-red` | `#C62828` | `#FF0012` | 5.62:1 |

규칙

- 흰 글자를 올리는 배경은 `--color-primary`만 쓴다(7.32:1). `--color-secondary` 위 흰 글자는 3.67:1이라 24px 이상 큰 글자일 때만 쓴다.
- `--color-text-muted`보다 옅은 색으로 글자를 쓰지 않는다.
- 색만으로 정보를 전달하지 않는다. 예: 버스 노선은 색과 함께 "간선/지선" 글자를 표시하고, 필수 입력은 `*`와 함께 "(필수)"를 읽어준다.

### 3-2. 다크 모드 색

라이트 모드와 같은 토큰 이름을 쓰고 값만 바꾼다. 배경은 순수 검정 대신 붉은 기가 살짝 도는 어두운 색으로 콘셉트를 이어간다. 대비는 `--color-bg`(#181415) 기준.

| 토큰 | 라이트 | 다크 | 다크 대비 |
| --- | --- | --- | --- |
| `--color-primary` (글자·링크·아이콘) | `#AC0B3D` | `#F27A9B` | 6.99:1 |
| `--color-primary-fill` (버튼 배경, 흰 글자) | `#AC0B3D` | `#AC0B3D` | 흰 글자 7.32:1 |
| `--color-primary-subtle` | `#FCEFF3` | `#3A1E27` | 배경용 |
| `--color-secondary` | `#BD7070` | `#D99A9A` | 7.86:1 |
| `--color-secondary-text` | `#A35A5A` | `#D99A9A` | 7.86:1 |
| `--color-bg` | `#FFFFFF` | `#181415` | - |
| `--color-bg-subtle` (크림 구역) | `#FFF8E0` | `#2A2320` | 본문 대비 12.57:1 |
| `--color-bg-muted` / 카드 | `#F4F4F4` | `#221C1E` | - |
| `--color-text` | `#333333` | `#EDE6E8` | 14.86:1 |
| `--color-text-muted` | `#6B6B6B` | `#A89FA2` | 7.09:1 (크림 구역 5.99:1) |
| `--color-border` | `#EEEEEE` | `#3A3033` | 장식용 |
| `--color-input-border` | `#8C8C8C` | `#7D7175` | 3.91:1 |
| `--color-error` | `#C62828` | `#FF8A80` | 8.00:1 |
| `--color-success` | `#2E7D32` | `#81C784` | 9.08:1 |
| `--color-bus-blue / green / red` | `#344CFF` / `#1A7F37` / `#C62828` | `#8FA8FF` / `#7BC67E` / `#FF8A8A` | 8.01 / 8.89 / 8.05:1 |

규칙

- 라이트에서 primary 하나로 쓰던 것을 다크에서는 "글자용(`--color-primary`)"과 "버튼 배경용(`--color-primary-fill`)"으로 나눈다. `#AC0B3D` 글자는 어두운 배경에서 대비가 부족하기 때문이다.
- 그림자는 어두운 배경에서 잘 안 보이므로 다크에서는 테두리(`--color-border`)로 구분한다.
- 사진·일러스트는 그대로 두고, 흰 배경이 들어간 이미지(리플렛 썸네일 등)는 카드 안에 넣어 경계를 준다.
- 카카오맵은 다크 테마가 없어 지도 영역만 라이트로 둔다. `[확인 필요]`

### 3-3. 글꼴

| 역할 | v2 서체 | v1 서체 | 이유 |
| --- | --- | --- | --- |
| 제목(display) | Jua | Jua | "둥글둥글한 느낌"을 가장 잘 보여주는 요소라 유지. 큰 제목에만 씀 |
| 본문·UI·숫자 | Pretendard (확정) | Noto Sans KR, Titillium Web | 한 서체로 한글·영문·숫자를 모두 처리해 2종을 1종으로 줄임. 가변 폰트·부분 글꼴로 용량을 줄일 수 있음 |

Next.js의 `next/font`로 불러와 글꼴이 늦게 떠서 화면이 흔들리는 문제를 막는다.

글자 크기 (데스크톱 / 모바일)

| 토큰 | 데스크톱 | 모바일 | 줄 높이 | 굵기 | 서체 | 용도 |
| --- | --- | --- | --- | --- | --- | --- |
| `--text-display` | 48px | 32px | 1.25 | 400 | Jua | 메인 비주얼 문구 |
| `--text-h1` | 36px | 28px | 1.3 | 400 | Jua | 페이지 제목 |
| `--text-h2` | 28px | 22px | 1.35 | 700 | Pretendard | 섹션 제목 |
| `--text-h3` | 20px | 18px | 1.4 | 700 | Pretendard | 카드 제목 |
| `--text-body-lg` | 18px | 17px | 1.6 | 400 | Pretendard | 소개 글 |
| `--text-body` | 16px | 16px | 1.6 | 400 | Pretendard | 본문 (iOS 입력칸 자동 확대를 막으려면 입력칸은 16px 이상) |
| `--text-sm` | 14px | 14px | 1.5 | 400 | Pretendard | 버튼, 메뉴, 날짜 |
| `--text-xs` | 12px | 12px | 1.5 | 400 | Pretendard | 태그, 캡션 (본문에는 쓰지 않음) |

v1에서 쓴 15가지 크기를 8단계로 줄였다. (v1의 54·45·40px 제목 → 48px, 30·32px → 36px 등으로 합침)

### 3-4. 간격·모서리·그림자·브레이크포인트

| 토큰 | 값 | 비고 |
| --- | --- | --- |
| `--space-1` ~ `--space-8` | 4, 8, 12, 16, 24, 32, 48, 64px | 4의 배수 |
| `--radius-sm` | 8px | 입력칸, 태그 |
| `--radius-md` | 16px | 카드, 버튼 (v1 15px을 4의 배수로 맞춤) |
| `--radius-lg` | 24px | 큰 배너, 모달 (v1 25px) |
| `--radius-leaf` | 24px 0 24px 24px | v1 메인 배너의 한쪽 모서리만 각진 모양. 콘셉트를 상징하는 모양이라 유지 |
| `--radius-full` | 9999px | 알약형 버튼, 아바타 |
| `--shadow-sm` | 0 1px 3px rgba(0,0,0,.12) | 카드 기본 |
| `--shadow-md` | 0 4px 12px rgba(51,51,51,.16) | 카드 hover, 드롭다운 (v1 `4px 4px 4px rgba(51,51,51,.25)`를 부드럽게) |
| 브레이크포인트 | 모바일 ~767 / 태블릿 768~1023 / 데스크톱 1024~ | 360px부터 깨지지 않게 확인 |
| 콘텐츠 최대 폭 | 1200px | 좌우 여백 모바일 16px, 데스크톱 24px |
| 터치 영역 | 최소 44×44px | iOS 권장 크기 |

### 3-5. 아이콘·모션

| 항목 | v2 | v1 |
| --- | --- | --- |
| 아이콘 | Lucide 한 세트만 사용 ([ADR-0005](adr/0005-tailwind-lucide-shadcn.md)), 둥근 선 끝으로 콘셉트에 맞음 | Font Awesome + Material Icons |
| 모션 | 150~250ms, `ease-out`. 사용자가 "동작 줄이기"를 켜면(`prefers-reduced-motion`) 탱크가 차오르는 효과와 전환 효과를 끔 | 기준 없음 |

## 4. 컴포넌트

shadcn/ui를 기본으로 쓰고 우리 토큰으로 스타일을 고친다. ([ADR-0005](adr/0005-tailwind-lucide-shadcn.md)) shadcn/ui에 없는 BottomTabBar, TankMap, EmptyState는 직접 만든다.

| 컴포넌트 | 변형(variant) | 상태 | 접근성 체크 | 쓰이는 화면 |
| --- | --- | --- | --- | --- |
| Button | primary(채움), secondary(테두리), ghost(글자만) / 크기 sm·md·lg | default, hover, focus, disabled, loading | 포커스 외곽선, loading 중 `aria-busy`, 아이콘만 있으면 `aria-label` | 전체 |
| Header | 데스크톱(대메뉴+드롭다운), 모바일(햄버거) | 스크롤 시 그림자 | 드롭다운 키보드 열기·닫기(Esc), 햄버거 `aria-expanded` | 전체 |
| BottomTabBar | 앱 전용 4탭 | 선택됨 | `aria-current="page"` | 앱 |
| Footer | 기본, 앱(최소화) | - | 링크 목록 `nav`로 묶기 | 전체 |
| Card | 행사(이미지+기간+상태 태그), 공지(제목+날짜), 시설(T0~T6) | hover, focus | 카드 전체가 링크일 때 제목 하나만 링크로 | 메인, 행사, 공원안내 |
| Tag | 진행 중(primary), 예정(secondary), 종료(muted) | - | 색과 글자로 함께 표시 | 행사 |
| TankMap | 공원안내. 바탕 `--color-bg-subtle`, 고르지 않은 탱크 `--color-secondary`, 원은 `--radius-full` | 선택됨(천연색 사진 + primary 테두리) | `role="tablist"`, 화살표 키 이동, 원마다 "T3 탱크원형" 이름 | 공원안내 |
| Tabs | 기본 | 선택됨 | `role="tablist"`, 화살표 키 이동 | 오시는길(교통수단), 이용안내 |
| Accordion | FAQ | 열림, 닫힘 | `aria-expanded`, `aria-controls` | FAQ |
| SearchBar | 헤더, 페이지 내 | 입력 중, 결과 없음 | `role="search"`, 라벨 | 헤더, 공지, FAQ, 검색 |
| Pagination | 번호형 | 현재 페이지, 비활성 | `aria-current="page"`, 이전·다음 라벨 | 공지, 행사, 문의 |
| Form 요소 | Input, Textarea, Select, Checkbox, FileUpload | default, focus, error, disabled | `label` 연결, 에러 문구 `aria-describedby`, 필수 표시 | 문의하기, 관리자 |
| Table | 기본, 모바일에서 카드형으로 바뀜 | - | `th scope` | 공지 목록, 버스 노선, 관리자 |
| Modal / BottomSheet | 확인, 지도 앱 선택(앱) | 열림 | 포커스 가두기, Esc로 닫기, 닫힌 뒤 원래 버튼으로 포커스 복귀 | 길찾기, 관리자 삭제 확인 |
| Toast | 성공, 에러 | - | `role="status"` | 문의 등록, 관심 등록 |
| EmptyState | 결과 없음, 데이터 없음 | - | - | 검색, 내 문의 |
| Skeleton | 카드, 목록 | 로딩 | `aria-busy` | 목록 화면 |

## 5. 구현 방식

- 토큰은 `app/styles/tokens.css`에 CSS 변수로 정의한다. Tailwind 테마에 이 변수를 연결해 클래스로 쓴다. ([ADR-0005](adr/0005-tailwind-lucide-shadcn.md))
- 다크 모드(Must)는 `<html data-theme="dark">`에서 토큰 값만 바꾼다. 컴포넌트에 색 값을 직접 쓰지 않는다. Figma에서도 색 변수에 Light / Dark 모드 2개를 만든다.
- Figma에 디자인 시스템(변수·컴포넌트)을 만들고, 토큰·컴포넌트 이름을 이 문서와 같게 맞춘다. (확정)

## 6. 열린 질문

- [x] 본문 서체 Pretendard 확정 (2026-12-14)
- [ ] `--color-secondary-text` 값(`#A35A5A`)이 v1 느낌과 너무 다르지 않은지 시안으로 확인
- [x] 아이콘 세트: Lucide (2026-12-14)
- [x] Figma에 디자인 시스템을 만든다 (2026-12-14)
- [x] Figma 본문 서체: 글자 스타일을 Pretendard로 변경 (2026-12-15)
- [ ] Figma 무료(Starter) 플랜은 변수 모드가 1개라 라이트·다크를 `Color · Light`, `Color · Dark` 두 컬렉션으로 나눔
