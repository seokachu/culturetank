# ADR-0005: 스타일링은 Tailwind CSS, 아이콘은 Lucide, 컴포넌트는 shadcn/ui로 한다

- 상태: 확정
- 날짜: 2026-12-14

## 배경

[04 디자인 시스템](../04-design-system.md)의 토큰(라이트·다크)을 코드로 옮길 스타일링 방식과 아이콘 세트를 정해야 했다.

## 선택지

| 선택지 | 장점 | 단점 |
| --- | --- | --- |
| CSS Modules | 일반 CSS 그대로, 배우기 쉬움 | 토큰·반응형·다크 모드 규칙을 직접 다 써야 함 |
| Tailwind CSS | 토큰을 테마로 등록하면 클래스로 바로 씀, `dark:` 변형으로 다크 모드 처리, shadcn/ui와 바로 연결 | 클래스가 길어짐 |

아이콘: Lucide, Phosphor, Tabler, Material Symbols Rounded를 같은 12개 아이콘으로 비교했다.

## 결정

- 스타일링: Tailwind CSS. 토큰은 CSS 변수로 정의하고 Tailwind 테마에 연결한다.
- 아이콘: Lucide (`lucide-react`). 선 끝이 둥글어 콘셉트에 맞고, 쓰는 아이콘만 번들에 들어가며, shadcn/ui의 기본 아이콘이다.
- 컴포넌트: shadcn/ui (2026-12-15 확정). Radix 기반이라 Dialog·Accordion·Tabs·DropdownMenu·Sheet 등의 키보드 조작, 포커스 가두기, `aria-*` 처리가 들어 있어 [04 디자인 시스템 4장](../04-design-system.md#4-컴포넌트)의 접근성 조건을 대부분 채운다. 코드를 프로젝트에 복사해 쓰는 방식이라 우리 토큰(라이트·다크)과 둥근 모서리로 직접 고친다.

## 영향

- 디자인 시스템 문서의 토큰 이름을 Tailwind 테마 이름과 맞춘다.
- v1에서 쓰던 Font Awesome·Material Icons는 v2에서 쓰지 않는다.
- shadcn/ui의 테마 변수(`--primary`, `--background` 등)를 우리 토큰 값에 연결한다. 컴포넌트 이름은 shadcn/ui 이름을 따르고, Figma 컴포넌트 이름도 같게 맞춘다.
- shadcn/ui에 없는 컴포넌트(BottomTabBar, Slider 메인 비주얼, EmptyState 등)는 직접 만든다.
