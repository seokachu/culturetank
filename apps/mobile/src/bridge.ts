// 웹 ↔ 앱 메시지 (ADR-0008). 모두 { type, payload } 한 가지 형식.
// 웹 → 앱: REQUEST_PUSH, OPEN_MAP, OPEN_EXTERNAL
// 앱 → 웹: 앱이 직접 API-060을 호출하는 스크립트를 웹뷰에 주입한다(같은 출처라 세션 쿠키가 붙는다).
export type WebToApp =
  | { type: "REQUEST_PUSH" }
  | { type: "OPEN_MAP"; payload: { app: "apple" | "kakao" | "naver"; name: string; lat: number; lng: number } }
  | { type: "OPEN_EXTERNAL"; payload: { url: string } };

export function parseMessage(data: string): WebToApp | null {
  try {
    const m = JSON.parse(data);
    if (m && typeof m.type === "string") return m as WebToApp;
  } catch {}
  return null;
}

/** 웹뷰 안에서 기기 토큰을 등록하는 스크립트 */
export function registerDeviceScript(token: string) {
  const body = JSON.stringify({ token, platform: "ios" });
  return `fetch("/api/me/devices",{method:"POST",credentials:"include",headers:{"Content-Type":"application/json"},body:${JSON.stringify(body)}}).catch(function(){});true;`;
}
