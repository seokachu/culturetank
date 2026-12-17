# 탱크산책 앱 (Expo)

v2 웹을 네이티브 하단 탭 바 + 웹뷰로 감싼 비공식 앱이다. 번들 ID는 `com.seokachu.culturetank`. 결정 배경은 [ADR-0008](../../docs/adr/0008-ios-app-expo.md), 푸시는 [ADR-0009](../../docs/adr/0009-push-expo.md).

## 실행

```bash
npm install
# 웹 개발 서버(apps/web)를 먼저 켠다: npm run dev
npm start          # Expo 개발 서버 → iOS 시뮬레이터(i) 또는 Expo Go
npm run typecheck
```

`npm start`는 `localhost:3000`을 열고(`EXPO_PUBLIC_WEB_URL`), 배포용 빌드는 `app.json`의 `extra.webUrl`(배포 사이트)을 연다. http 주소에서는 카카오맵이 보이지 않는다(iOS가 http 지도 파일을 막음).

## TestFlight 배포

```bash
npx eas-cli build --platform ios --profile production --auto-submit
```

Apple 계정 로그인은 명령을 실행한 사람이 직접 한다. 인증서와 빌드 번호는 EAS가 관리한다.

## 구조

| 파일 | 역할 |
| --- | --- |
| `src/App.tsx` | 탭마다 웹뷰 유지, 시작 화면·스켈레톤·오프라인 화면(FN-102), 외부 링크는 브라우저로, 카카오 로그인은 앱 안에서 |
| `src/Shell.ios.tsx` | iOS 탭 바. 시스템 탭 바를 써서 iOS 26부터 리퀴드 글라스로 보인다 |
| `src/Shell.tsx` | 안드로이드 탭 바. 굵은 선의 팝 테마 |
| `src/bridge.ts` | 웹 ↔ 앱 메시지 `{ type, payload }` (REQUEST_PUSH, OPEN_MAP, OPEN_EXTERNAL, OPEN_SETTINGS), 페이지에 넣는 스크립트(탭 전환, 상태 표시줄 색, 창이 열리면 탭 바 숨기기), 앱 → 웹 알림 권한 상태 |
| `src/push.ts` | 알림 권한·Expo 푸시 토큰(FN-080), 알림을 누르면 `data.url` 열기 |
| `src/maps.ts` | 카카오맵·네이버 지도·티맵 길찾기(FN-022) |
| `src/config.ts` | 웹 주소, User-Agent 표식 `CultureTankApp/1.0`, 탭 정의 |

웹은 User-Agent의 `CultureTankApp`으로 앱을 알아보고(`apps/web/src/lib/app-bridge.ts`), 앱에서는 v1 링크를 모두 숨기고 길찾기·알림 요청을 메시지로 보낸다.

## 아직 못 한 것

- Apple 로그인(`expo-apple-authentication`): App Store 정식 심사 전에 필요(가이드라인 4.8). TestFlight 내부 테스트에는 없어도 된다
- 실기기에서 푸시 알림 확인
