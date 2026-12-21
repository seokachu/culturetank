"use client";

import { useIsApp } from "@/hooks/use-is-app";

// 앱은 공식 앱으로 오해하지 않도록 앱 이름을, 웹은 사이트 이름을 쓴다
export function SiteName() {
  return useIsApp() ? "탱크산책" : "문화비축기지";
}
