# 문화비축기지 v2

서울 마포구의 공원 **문화비축기지** 사이트를 리디자인한 개인 포트폴리오입니다. 2021년에 HTML·CSS·JavaScript로 만든 v1을, 2026년에 기획부터 디자인, 화면, 서버, iOS 앱까지 새로 만들었습니다.

**[v2 사이트 보기](https://culturetank.vercel.app)** | [v1 사이트 보기](https://seokachu.github.io/culturetank/) | [기획·설계 문서](docs/README.md)

> 비공식 리디자인이며 실제 공원 운영과 관계없습니다.

![v2 메인 화면](docs/assets/readme/home.jpg)

## v1에서 v2로

| v1 (2021) | v2 (2026) |
| --- | --- |
| ![v1 메인](docs/assets/readme/v1.jpg) | ![v2 공원안내](docs/assets/readme/park-info.jpg) |
| 정적 HTML·CSS·JavaScript | Next.js, 데이터베이스, 로그인 |
| 직접 써 넣은 예시 행사와 공지 | 실제 공원 정보, 행사는 매일 자동으로 가져오기 |
| PC 전용 고정 폭 | 모바일·PC 반응형, iOS 앱 |

v1 코드는 고치지 않고 그대로 두었으며, v2 안에서도 "v1 보기" 버튼으로 비교해 볼 수 있습니다.

## 주요 기능

- **오늘의 공원**: 오늘의 행사, 해설 투어 시간, 날씨를 일력 한 장으로 보여 줍니다.
- **공원안내 지도**: 직접 그린 지도에서 탱크(T0~T6)를 골라 사진과 설명을 봅니다.
- **행사소식**: 서울 열린데이터광장과 공연예술통합전산망(KOPIS), 서울의 공원 새소식에서 매일 행사와 공지를 가져옵니다. 서울시 행사는 공식 포스터를, 나머지는 행사 정보로 자동으로 그린 포스터를 보여 줍니다.
- **오시는길**: 카카오맵과 지도 앱 길찾기를 연결했습니다.
- **회원**: 카카오 로그인, 관심 행사, 문의하기와 답변 확인.
- **관리자**: 행사·공지·자주하는 질문·문의 관리.

![행사소식 화면](docs/assets/readme/event.jpg)

## iOS 앱 "탱크산책"

웹 화면에 iOS 기본 탭 바(iOS 26의 리퀴드 글라스)를 얹은 Expo 앱입니다. 지금은 TestFlight로 시험하고 있습니다.

<p>
  <img src="docs/assets/readme/app-home.jpg" width="240" alt="앱 홈 탭">
  <img src="docs/assets/readme/app-event.jpg" width="240" alt="앱 행사 탭">
  <img src="docs/assets/readme/app-directions.jpg" width="240" alt="앱 오시는길 탭">
</p>

## 기술

| 구분 | 사용한 것 |
| --- | --- |
| 웹 | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, shadcn/ui |
| 서버 | Route Handlers, Prisma 7, PostgreSQL (Neon), Auth.js, zod |
| 앱 | Expo SDK 58, React Native, EAS Build |
| 배포·검사 | Vercel, Vercel Cron, Vitest, ESLint |

기술을 고른 이유는 [의사결정 기록(ADR)](docs/adr/)에 남겼습니다.

## 폴더

| 위치 | 내용 |
| --- | --- |
| [`apps/web`](apps/web/README.md) | v2 웹과 서버 |
| [`apps/mobile`](apps/mobile/README.md) | iOS 앱 |
| [`docs`](docs/README.md) | 기획서, 화면 구조, 디자인 시스템, 기능·API 명세, ERD |
| 맨 위의 `*.html` 등 | v1 원본 |

## 실행

Node.js와 Docker가 필요합니다. 외부 계정 없이도 개발용 로그인과 예시 데이터로 실행됩니다.

```bash
cd apps/web
cp .env.example .env        # AUTH_SECRET 채우기: npx auth secret
npm install
npm run db:up
npx prisma migrate deploy
npm run db:seed
npm run dev                 # http://localhost:3000
```

앱 실행 방법은 [apps/mobile/README.md](apps/mobile/README.md)에 있습니다.

## 자료 출처

- 공원 정보: [서울의 공원](https://parks.seoul.go.kr/content.do?key=2604300014)
- 행사: [서울 열린데이터광장](https://data.seoul.go.kr), 공연예술통합전산망(KOPIS)
- 날씨: [Open-Meteo](https://open-meteo.com/)
- 지도: 카카오맵
