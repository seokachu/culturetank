# ADR-0009: 푸시 알림은 Expo 푸시 서비스로 보낸다

- 상태: 확정
- 날짜: 2026-12-15

## 배경

관심 행사 알림(FN-082)과 문의 답변 알림(FN-083)을 iOS 앱으로 보내야 한다. 앱은 Expo로 만든다([ADR-0008](0008-ios-app-expo.md)).

## 선택지

| 선택지 | 장점 | 단점 |
| --- | --- | --- |
| Expo 푸시 서비스 | 서버에서 HTTPS 요청 하나로 발송, APNs 인증서는 EAS가 관리, 무료, `expo-server-sdk`로 묶음 발송·결과 확인 | Expo 서버를 한 번 거침 |
| APNs 직접 연동 | 중간 단계 없음 | .p8 키·HTTP/2 연결·토큰 관리를 직접 구현 |
| Firebase Cloud Messaging | 안드로이드까지 한 번에 | Firebase 프로젝트 설정이 추가로 필요, 지금은 iOS만 출시 |

## 결정

Expo 푸시 서비스를 쓴다.

- 앱: `expo-notifications`로 Expo 푸시 토큰(`ExponentPushToken[...]`)을 받아 웹뷰에 전달 → API-060으로 저장.
- 서버: `expo-server-sdk`로 묶어서 보내고, 발송 결과(receipt)를 확인해 `DeviceNotRegistered`인 토큰은 삭제한다.
- 알림을 누르면 열 화면은 `data.url`(예: `/event/7`)로 보내고, 앱이 해당 탭의 웹뷰로 연다.

## 영향

- ERD의 `DeviceToken.token`에는 Expo 푸시 토큰을 저장한다.
- 나중에 안드로이드를 내도 같은 방식으로 보낼 수 있다.
