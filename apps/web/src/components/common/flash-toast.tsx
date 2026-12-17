"use client";

import { useEffect } from "react";
import { toast } from "sonner";

// 페이지를 옮긴 뒤 보여줄 안내 (예: 탈퇴 완료). sessionStorage "flash" 를 한 번 읽고 지운다.
export function FlashToast() {
  useEffect(() => {
    const msg = sessionStorage.getItem("flash");
    if (msg) {
      sessionStorage.removeItem("flash");
      toast(msg);
    }
  }, []);
  return null;
}
