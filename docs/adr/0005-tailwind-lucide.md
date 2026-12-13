# ADR-0005: 스타일링은 Tailwind CSS, 아이콘은 Lucide로 한다

- 상태: 확정 (shadcn/ui 도입은 검토 중)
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
- 컴포넌트: shadcn/ui 도입을 검토 중. `[확인 필요]`

## 영향

- 디자인 시스템 문서의 토큰 이름을 Tailwind 테마 이름과 맞춘다.
- v1에서 쓰던 Font Awesome·Material Icons는 v2에서 쓰지 않는다.
