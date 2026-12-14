# 문화비축기지 iOS 앱 (Expo)

v2 웹을 네이티브 하단 탭 바 + 웹뷰로 감싼 앱이다. 결정 배경은 [ADR-0008](../../docs/adr/0008-ios-app-expo.md), 푸시는 [ADR-0009](../../docs/adr/0009-push-expo.md).

## 실행

```bash
npm install
# 웹 개발 서버(apps/web)를 먼저 켠다: npm run dev
npm start          # Expo 개발 서버 → iOS 시뮬레이터(i) 또는 Expo Go
npm run typecheck
```

시뮬레이터에서 `localhost:3000`이 그대로 열린다. 실기기는 `app.json`의 `extra.webUrl`을 개발 PC의 내부 IP나 배포 주소로 바꾼다.

## 구조

| 파일 | 역할 |
| --- | --- |
| `src/App.tsx` | 하단 탭 바(홈·행사·오시는길·마이), 탭마다 웹뷰 유지, 오프라인 화면(FN-102), 외부 링크는 브라우저로 |
| `src/bridge.ts` | 웹 ↔ 앱 메시지 `{ type, payload }` (REQUEST_PUSH, OPEN_MAP, OPEN_EXTERNAL, OPEN_SETTINGS), 앱 → 웹 알림 권한 상태 |
| `src/push.ts` | 알림 권한·Expo 푸시 토큰(FN-080), 알림을 누르면 `data.url` 열기 |
| `src/maps.ts` | 애플 지도·카카오맵·네이버 지도 길찾기(FN-022) |
| `src/config.ts` | 웹 주소, User-Agent 표식 `CultureTankApp/1.0`, 탭 정의 |

웹은 User-Agent의 `CultureTankApp`으로 앱을 알아보고(`apps/web/src/lib/app-bridge.ts`), 앱에서는 v1 보기 버튼을 숨기고 길찾기·알림 요청을 메시지로 보낸다.

## 아직 계정이 필요해서 못 한 것

- Expo(EAS) 프로젝트 생성 → `extra.eas.projectId` 채우기 (없으면 푸시 토큰을 받지 않는다)
- Apple Developer 계정 → EAS Build·Submit, Apple 로그인(`expo-apple-authentication`)
- 카카오·구글 로그인을 `expo-web-browser` 인증 세션으로 여는 흐름 (웹 쪽 OAuth 앱 등록 후)
- 앱 아이콘·스플래시 (현재 Expo 기본 이미지)
