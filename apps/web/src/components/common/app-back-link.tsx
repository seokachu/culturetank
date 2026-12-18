"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useIsApp } from "@/hooks/use-is-app";

// 앱(웹뷰)에는 브라우저 뒤로가기 버튼이 없어서, 약관처럼 다 읽고 나가는 페이지 맨 아래에 둔다. 웹에서는 숨긴다
export function AppBackLink() {
  const isApp = useIsApp();
  const router = useRouter();
  if (!isApp) return null;
  return (
    <div className="mt-8 flex justify-center">
      <Button variant="outline" className="h-12 rounded-full px-6 text-base" onClick={() => (window.history.length > 1 ? router.back() : router.push("/"))}>
        <ArrowLeft className="size-5" />
        돌아가기
      </Button>
    </div>
  );
}
