"use client";

import { useIsApp } from "@/hooks/use-is-app";

// 앱(웹뷰)에서는 숨기는 요소. 예: 관리자 메뉴 (기능명세서 FN-090 비고)
export function WebOnly({ children }: { children: React.ReactNode }) {
  return useIsApp() ? null : children;
}
