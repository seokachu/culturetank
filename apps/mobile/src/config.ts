import Constants from "expo-constants";
import type { AndroidSymbol, SFSymbol } from "expo-symbols";

// 웹 주소: 기본은 배포 사이트(app.json extra.webUrl). 개발할 때만 EXPO_PUBLIC_WEB_URL 로 바꾼다 (npm start)
export const WEB_URL: string = process.env.EXPO_PUBLIC_WEB_URL || (Constants.expoConfig?.extra?.webUrl as string);
export const WEB_ORIGIN = new URL(WEB_URL).origin;

// 웹이 앱을 구분하는 User-Agent 표식 (FN 공통 규칙). 웹 src/lib/app-bridge.ts 와 같아야 한다.
export const APP_UA = "CultureTankApp/1.0";

// 카카오 로그인 화면. 밖의 브라우저로 나가면 로그인 쿠키가 앱에 남지 않아서 웹뷰 안에서 연다 (FN-070)
const LOGIN_HOSTS = ["kauth.kakao.com", "accounts.kakao.com", "logins.daum.net"];

/** 앱 안에서 열어도 되는 주소인지 */
export function opensInApp(url: string) {
  if (/^(about|blob|data):/.test(url)) return true;
  try {
    const { origin, protocol, hostname } = new URL(url);
    return origin === WEB_ORIGIN || (protocol === "https:" && LOGIN_HOSTS.includes(hostname));
  } catch {
    return false;
  }
}

export const BRAND = "#ac0b3d";
export const colors = { bg: "#fffaf0", fg: "#111111", muted: "#5c564c", border: "#111111" };

export type TabKey = "home" | "event" | "directions" | "my";
export const TABS: { key: TabKey; label: string; path: string; icon: { ios: SFSymbol; android: AndroidSymbol } }[] = [
  { key: "home", label: "홈", path: "/", icon: { ios: "house.fill", android: "home" } },
  { key: "event", label: "행사", path: "/event", icon: { ios: "calendar", android: "calendar_month" } },
  { key: "directions", label: "오시는길", path: "/directions", icon: { ios: "mappin.and.ellipse", android: "location_on" } },
  { key: "my", label: "마이", path: "/mypage", icon: { ios: "person.fill", android: "person" } },
];

/** 경로가 어느 탭에 속하는지 */
export function tabForPath(path: string): TabKey {
  if (path.startsWith("/event")) return "event";
  if (path.startsWith("/directions")) return "directions";
  if (path.startsWith("/mypage") || path.startsWith("/login") || path.startsWith("/inquiry")) return "my";
  return "home";
}
