# 04. 디자인 시스템

- 상태: 초안
- 최종 수정일: 2026-12-17
- Figma: [문화비축기지 v2 디자인](https://www.figma.com/design/wGivc0ethx988cCP2IDtSM) (변수·글자 스타일·컴포넌트·화면 1차)
- 관련 문서: [01 현황 분석](01-as-is.md), [03 IA](03-ia.md), [ADR-0004](adr/0004-keep-v1-design-concept.md), [ADR-0012](adr/0012-tank-map-redesign.md), [ADR-0013](adr/0013-pop-home.md)

> 2026-12-17부터 모든 화면이 팝 테마를 씁니다([ADR-0013](adr/0013-pop-home.md)). 실제 값은 `apps/web/src/app/globals.css`와 `pop.css`에 있습니다.
>
> v1 CSS(`css/*.css`)에서 실제로 쓴 값을 뽑아 출발점으로 삼았습니다. `[확인 필요]`는 제안 값입니다.
> 명도 대비는 WCAG 2.1 공식으로 계산했고, 본문 글자는 4.5:1, 큰 글자(24px 이상 또는 18.66px 이상 굵게)와 아이콘은 3:1이 기준입니다.

## 1. 디자인 방향

| 항목 | v1 | v2 |
| --- | --- | --- |
| 콘셉트 키워드 | 어두운 핑크, 둥글둥글한 느낌 | 팝: 굵은 테두리, 원색 면, 블록 그림자. 둥근 모양과 로고의 핑크만 이어감 ([ADR-0013](adr/0013-pop-home.md)) |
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

### 3-1. 색 (라이트)

원색 면 위 글자는 항상 검정 `#111111`이다.

| 토큰 | 값 | 용도 | 검정 글자 대비 |
| --- | --- | --- | --- |
| `--pop-yellow` (= `--primary`, `--accent`) | `#FFD83D` | 주요 버튼, 선택됨, hover, 푸터, 약관류 제목 띠 | 13.62:1 |
| `--pop-pink` | `#FF6F9C` | 공원소개 제목 띠, 로그인 배경 | 7.20:1 |
| `--pop-blue` | `#5B8CFF` | 공원소식 제목 띠 | 5.97:1 |
| `--pop-mint` | `#2FC9AE` | 알림마당 제목 띠, 탱크 지도, 답변 완료 | 9.07:1 |
| `--pop-orange` | `#FF8A3D` | 자료실 제목 띠 | 8.05:1 |

| 토큰 | 값 | 용도 | 크림 배경 대비 |
| --- | --- | --- | --- |
| `--background` | `#FFFAF0` | 페이지 배경 | - |
| `--card` | `#FFFFFF` | 상자, 입력칸 | - |
| `--foreground`, `--border`, `--input` | `#111111` | 글자, 테두리, 그림자 | 18.15:1 |
| `--muted-foreground` | `#5C564C` | 날짜, 보조 설명 | 6.98:1 |
| `--brand` | `#AC0B3D` | 로고, 현재 메뉴, 개수 | 7.03:1 |
| `--destructive` | `#C62828` | 에러, 필수 표시 | 5.40:1 |
| `--success` | `#2E7D32` | 완료 메시지 | 4.93:1 |
| `--ring` | `#1F4FD8` (원색 면 위에서는 검정) | 키보드 포커스 | 6.37:1 |
| `--bus-blue / green / red` | `#344CFF` / `#1A7F37` / `#C62828` | 버스 노선 | 5.57:1 / 4.88:1 / 5.40:1 |

규칙

- 원색 면에는 `.surface`를 함께 붙인다. 다크 모드에서도 안쪽 글자와 테두리를 검정으로 고정한다.
- 원색은 글자색으로 쓰지 않고 면에만 쓴다.
- 색만으로 정보를 전달하지 않는다. 예: 버스 노선은 "간선/지선" 글자를, 행사 상태는 태그 글자를 함께 보여준다.

### 3-2. 다크 모드 색

배경을 어둡게, 테두리와 그림자를 크림색으로 뒤집는다. 원색 면은 그대로 둔다.

| 토큰 | 값 | 배경(`#181415`) 대비 |
| --- | --- | --- |
| `--background` | `#181415` | - |
| `--card` | `#2A2226` | - |
| `--foreground`, `--border`, `--input` | `#FFFAF0` | 17.56:1 |
| `--muted-foreground` | `#C2B8BB` | 9.45:1 |
| `--brand` | `#F27A9B` | 6.99:1 |
| `--destructive` | `#FF8A80` | 8.00:1 |
| `--success` | `#81C784` | 9.08:1 |
| `--ring` | `#5B8CFF` | 5.78:1 |
| `--bus-blue / green / red` | `#8FA8FF` / `#7BC67E` / `#FF8A8A` | 8.01:1 / 8.89:1 / 8.05:1 |

- 카카오맵은 다크 테마가 없어 지도 영역만 라이트로 둔다. `[확인 필요]`

### 3-3. 글꼴

| 역할 | v2 서체 | v1 서체 |
| --- | --- | --- |
| 제목(h1·h2) | Black Han Sans | Jua |
| 본문·UI·작은 제목(h3) | Pretendard | Noto Sans KR, Titillium Web |

`next/font`로 불러와 글꼴이 늦게 떠서 화면이 흔들리는 문제를 막는다. 본문과 입력칸은 16px 이상으로 쓴다(iOS 입력칸 자동 확대 방지).

### 3-4. 테두리·모서리·그림자·브레이크포인트

| 항목 | 값 | 비고 |
| --- | --- | --- |
| 테두리 `--bw` | 3px, 관리자 2px | `border` 클래스의 기본 굵기 |
| 그림자 `--shadow-pop` | 5px 5px 0, 흐림 없음 | 눌러 볼 수 있는 상자는 hover 때 8px |
| 모서리 | 16px(입력칸), 24px(상자), 알약형(버튼·칩·태그·헤더) | |
| 브레이크포인트 | 모바일 ~767 / 태블릿 768~1023 / 데스크톱 1024~ | 360px부터 깨지지 않게 확인 |
| 콘텐츠 최대 폭 | 1360px | |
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
| Tag | 진행 중(노랑), 예정(흰색), 종료(회색) | - | 색과 글자로 함께 표시 | 행사 |
| TankMap | 공원안내. 민트 바탕에 검정 테두리를 두른 사진 원 | 선택됨(이름표가 노랑) | `role="tablist"`, 화살표 키 이동, 원마다 "T3 탱크원형" 이름 | 공원안내 |
| PageHeader | 메뉴 묶음별 색 띠 + 큰 제목 + 같은 메뉴 이동 칩 + 탱크(데스크톱) | 현재 메뉴 노랑 | `aria-current="page"` | 서브 화면 전체 |
| Tabs | 기본 | 선택됨 | `role="tablist"`, 화살표 키 이동 | 오시는길(교통수단), 이용안내 |
| Accordion | FAQ | 열림, 닫힘 | `aria-expanded`, `aria-controls` | FAQ |
| SearchBar | 헤더, 페이지 내 | 입력 중, 결과 없음 | `role="search"`, 라벨 | 헤더, 공지, FAQ, 검색 |
| Pagination | 번호형 | 현재 페이지, 비활성 | `aria-current="page"`, 이전·다음 라벨 | 공지, 행사, 문의 |
| Form 요소 | Input, Textarea, Select, Checkbox, FileUpload | default, focus, error, disabled | `label` 연결, 에러 문구 `aria-describedby`, 필수 표시 | 문의하기, 관리자 |
| Table | 기본, 모바일에서 카드형으로 바뀜 | - | `th scope` | 버스 노선, 관리자 |
| Modal / BottomSheet | 확인, 지도 앱 선택(앱) | 열림 | 포커스 가두기, Esc로 닫기, 닫힌 뒤 원래 버튼으로 포커스 복귀 | 길찾기, 관리자 삭제 확인 |
| Toast | 성공, 에러 | - | `role="status"` | 문의 등록, 관심 등록 |
| EmptyState | 결과 없음, 데이터 없음 | - | - | 검색, 내 문의 |
| Skeleton | 카드, 목록 | 로딩 | `aria-busy` | 목록 화면 |

## 5. 구현 방식

- 토큰은 `app/globals.css`에 CSS 변수로 정의하고, 탱크·행사 카드 같은 팝 장식은 `app/pop.css`에 둔다. Tailwind 테마에 이 변수를 연결해 클래스로 쓴다. ([ADR-0005](adr/0005-tailwind-lucide-shadcn.md))
- 다크 모드(Must)는 `<html data-theme="dark">`에서 토큰 값만 바꾼다. 컴포넌트에 색 값을 직접 쓰지 않는다. Figma에서도 색 변수에 Light / Dark 모드 2개를 만든다.
- Figma에 디자인 시스템(변수·컴포넌트)을 만들고, 토큰·컴포넌트 이름을 이 문서와 같게 맞춘다. (확정)

## 6. 열린 질문

- [x] 본문 서체 Pretendard 확정 (2026-12-14)
- [ ] Figma 변수와 화면을 팝 테마로 맞추기 (아직 1차 디자인)
- [x] 아이콘 세트: Lucide (2026-12-14)
- [x] Figma에 디자인 시스템을 만든다 (2026-12-14)
- [x] Figma 본문 서체: 글자 스타일을 Pretendard로 변경 (2026-12-15)
- [ ] Figma 무료(Starter) 플랜은 변수 모드가 1개라 라이트·다크를 `Color · Light`, `Color · Dark` 두 컬렉션으로 나눔
