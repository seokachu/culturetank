"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// FN-042 관심 등록·해제: 화면 먼저 바꾸고(낙관적 업데이트) 서버 요청. 지금은 서버 없이 화면만.
export function FavoriteButton({
  initial = false,
  title,
  variant = "icon",
}: {
  initial?: boolean;
  title: string;
  variant?: "icon" | "full";
}) {
  const [on, setOn] = useState(initial);

  function toggle(e: React.MouseEvent) {
    e.preventDefault();
    const next = !on;
    setOn(next);
    toast(next ? "관심 행사에 저장했어요" : "관심 행사에서 뺐어요", {
      description: next ? "행사 시작 전날 알림을 보내 드려요." : undefined,
    });
  }

  if (variant === "full") {
    return (
      <Button variant="outline" aria-pressed={on} onClick={toggle} className="h-12 flex-1 rounded-full text-base">
        <Heart className={cn("size-5", on && "fill-brand text-brand")} />
        {on ? "관심 행사 저장됨" : "관심 행사 저장"}
      </Button>
    );
  }

  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={`${title} 관심 행사 ${on ? "해제" : "저장"}`}
      onClick={toggle}
      className="inline-flex size-11 items-center justify-center rounded-full bg-background/90 shadow-sm backdrop-blur transition-transform active:scale-90"
    >
      <Heart className={cn("size-5", on ? "fill-brand text-brand" : "text-foreground")} />
    </button>
  );
}
