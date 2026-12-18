"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { logout } from "@/server/actions";

/** 관리자 체험 끝내기: 체험 계정에서 로그아웃하고 처음 화면으로 */
export function DemoExit() {
  const [pending, start] = useTransition();
  return (
    <Button
      variant="outline"
      className="h-10 rounded-full bg-white px-4"
      disabled={pending}
      onClick={() =>
        start(async () => {
          await logout();
          window.location.replace("/");
        })
      }
    >
      체험 끝내기
    </Button>
  );
}
