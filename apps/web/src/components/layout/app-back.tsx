"use client";

import { ChevronLeft } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useIsApp } from "@/hooks/use-is-app";

// 앱 탭의 첫 화면. 여기서는 뒤로 갈 곳이 없어 버튼을 숨긴다 (apps/mobile/src/config.ts TABS)
const TAB_ROOTS = ["/", "/event", "/directions", "/mypage"];

// 앱(웹뷰)에는 브라우저 뒤로가기 버튼이 없어서, 로고 왼쪽에 뒤로가기를 둔다
export function AppBack() {
  const isApp = useIsApp();
  const pathname = usePathname();
  const router = useRouter();
  if (!isApp || TAB_ROOTS.includes(pathname)) return null;

  const back = () => {
    if (window.history.length > 1) router.back();
    else router.push("/");
  };

  return (
    <button type="button" onClick={back} data-back aria-label="뒤로 가기">
      <ChevronLeft className="size-6" strokeWidth={2.75} />
    </button>
  );
}
