"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { toast } from "sonner";

// 페이지를 옮긴 뒤 보여줄 안내 (예: 문의 수정). sessionStorage "flash" 를 한 번 읽고 지운다.
// 레이아웃은 페이지를 옮겨도 다시 그려지지 않으므로, 주소가 바뀔 때마다 확인한다
export function FlashToast() {
  const pathname = usePathname();
  useEffect(() => {
    const msg = sessionStorage.getItem("flash");
    if (msg) {
      sessionStorage.removeItem("flash");
      toast(msg);
    }
  }, [pathname]);
  return null;
}
