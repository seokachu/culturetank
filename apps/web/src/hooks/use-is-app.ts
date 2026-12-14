"use client";

import { useSyncExternalStore } from "react";

// iOS 앱(Expo 웹뷰)은 User-Agent 끝에 "CultureTankApp"을 붙인다 (ADR-0008).
const subscribe = () => () => {};

export function useIsApp() {
  return useSyncExternalStore(
    subscribe,
    () => navigator.userAgent.includes("CultureTankApp"),
    () => false,
  );
}
