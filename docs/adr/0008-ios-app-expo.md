# ADR-0008: iOS 앱은 Expo + react-native-webview로 만든다

- 상태: 확정
- 날짜: 2026-12-15

## 배경

v2 웹을 iOS 웹뷰 앱으로 App Store에 출시한다. 앱 전용 기능(푸시 알림, 지도 앱 길찾기, Apple 로그인)이 필요하고, 웹사이트를 감싸기만 한 앱은 심사(가이드라인 4.2)에서 거절될 수 있다. Expo는 AI와 함께 3개 프로젝트에서 써본 적이 있다.

## 선택지

| 선택지 | 장점 | 단점 |
| --- | --- | --- |
| Expo + react-native-webview | 써본 도구, EAS가 인증서 서명·빌드·App Store 제출을 대신 처리, Apple 로그인·푸시를 네이티브로 구현, 하단 탭 바·오프라인 화면을 네이티브로 만들 수 있음 | 웹과 앱이 데이터를 주고받는 메시지 연결 코드(postMessage)를 직접 짜야 함 |
| Capacitor | 웹 코드에서 네이티브 기능을 바로 호출, 연결 코드가 적음 | 처음 쓰는 도구, 서명·빌드·제출을 Xcode에서 직접 해야 함 |

## 결정

Expo(EAS Build·Submit) + `react-native-webview`로 만든다.

| 기능 | 구현 |
| --- | --- |
| 화면 | 네이티브 하단 탭 바(홈 / 행사 / 오시는길 / 마이), 각 탭은 웹뷰로 웹 페이지를 띄움 |
| 오프라인 | 네트워크가 없으면 네이티브 오프라인 안내 화면 (FN-102) |
| 푸시 알림 | `expo-notifications`로 권한 요청·토큰 발급 → 웹뷰에 전달 → API-060으로 등록 |
| 소셜 로그인 | 카카오·구글은 `expo-web-browser`(인앱 인증 세션)로 로그인 후 세션 쿠키를 웹뷰에 연결, Apple은 `expo-apple-authentication` `[확인 필요: 세션 연결 방식]` |
| 길찾기 | 웹 페이지가 메시지를 보내면 앱이 `Linking`으로 애플 지도·카카오맵·네이버 지도 URL 스킴을 염 |
| 다크 모드 | 쓰지 않음 (2026-12-17 삭제, [ADR-0013](0013-pop-home.md)). 늘 밝은 화면 |

웹 ↔ 앱 메시지는 `{ type, payload }` 형식 하나로 통일하고 종류를 문서로 관리한다. 예: `PUSH_TOKEN`, `OPEN_MAP`, `LOGIN_START`, `THEME_CHANGED`.

## 영향

- 앱 코드는 별도 폴더(예: `apps/mobile`)에 둔다. 저장소 구조는 Next.js 설정 때 정한다.
- 웹에서 앱을 구분할 User-Agent 문자열을 정한다(FN 공통 규칙).
- 푸시 발송은 Expo 푸시 서비스로 한다([ADR-0009](0009-push-expo.md)).
