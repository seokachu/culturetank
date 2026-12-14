import Constants from "expo-constants";

// 웹 주소: app.json extra.webUrl (EAS 빌드 프로필에서 운영 주소로 바꾼다)
export const WEB_URL: string = (Constants.expoConfig?.extra?.webUrl as string | undefined) ?? "http://localhost:3000";
export const WEB_ORIGIN = new URL(WEB_URL).origin;

// 웹이 앱을 구분하는 User-Agent 표식 (FN 공통 규칙). 웹 src/lib/app-bridge.ts 와 같아야 한다.
export const APP_UA = "CultureTankApp/1.0";

export const BRAND = "#ac0b3d";

export type TabKey = "home" | "event" | "directions" | "my";
export const TABS: { key: TabKey; label: string; path: string; icon: string }[] = [
  { key: "home", label: "홈", path: "/", icon: "⌂" },
  { key: "event", label: "행사", path: "/event", icon: "★" },
  { key: "directions", label: "오시는길", path: "/directions", icon: "➤" },
  { key: "my", label: "마이", path: "/mypage", icon: "☺" },
];

/** 경로가 어느 탭에 속하는지 */
export function tabForPath(path: string): TabKey {
  if (path.startsWith("/event")) return "event";
  if (path.startsWith("/directions")) return "directions";
  if (path.startsWith("/mypage") || path.startsWith("/login") || path.startsWith("/inquiry")) return "my";
  return "home";
}
