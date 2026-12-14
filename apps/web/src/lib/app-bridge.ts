// 웹 → iOS 앱 메시지 (ADR-0008). 앱 쪽은 apps/mobile/src/bridge.ts
type RNWindow = Window & { ReactNativeWebView?: { postMessage: (data: string) => void } };

export function isApp() {
  return typeof navigator !== "undefined" && navigator.userAgent.includes("CultureTankApp");
}

/** 앱 안이면 메시지를 보내고 true, 웹이면 false */
export function postToApp(type: string, payload?: unknown) {
  const w = typeof window === "undefined" ? undefined : (window as RNWindow);
  if (!w?.ReactNativeWebView) return false;
  w.ReactNativeWebView.postMessage(JSON.stringify({ type, payload }));
  return true;
}

/** 앱이 웹뷰에 넣어 주는 iOS 알림 권한 상태 (apps/mobile src/App.tsx) */
export type PushPermission = "granted" | "denied" | "undetermined";
export function appPushPermission(): PushPermission | null {
  if (typeof window === "undefined") return null;
  return (window as Window & { CultureTankApp?: { pushPermission?: PushPermission } }).CultureTankApp?.pushPermission ?? null;
}
