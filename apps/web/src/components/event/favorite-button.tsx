"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { postToApp } from "@/lib/app-bridge";
import { Button } from "@/components/ui/button";
import { ApiError, api, goLogin } from "@/lib/api-client";
import { setFavoriteLocal, useMe } from "@/hooks/use-me";
import { cn } from "@/lib/utils";

// FN-042 관심 등록·해제: 화면을 먼저 바꾸고(낙관적 업데이트) 실패하면 되돌린다
export function FavoriteButton({ eventId, title, variant = "icon" }: { eventId: number; title: string; variant?: "icon" | "full" }) {
  const { loaded, user, favoriteIds } = useMe();
  const on = favoriteIds.has(eventId);
  const [busy, setBusy] = useState(false);

  async function toggle(e: React.MouseEvent) {
    e.preventDefault();
    if (!loaded || busy) return;
    if (!user) {
      toast("로그인하면 관심 행사를 저장할 수 있어요", { action: { label: "로그인", onClick: goLogin } });
      return;
    }
    const next = !on;
    setFavoriteLocal(eventId, next);
    setBusy(true);
    try {
      await api(`/api/events/${eventId}/favorite`, { method: next ? "PUT" : "DELETE" });
      // FN-080: 처음 관심 등록할 때 앱이 알림 권한을 묻는다(이미 허용했으면 토큰만 갱신)
      if (next) postToApp("REQUEST_PUSH");
      toast(next ? "관심 행사에 저장했어요" : "관심 행사에서 뺐어요", next ? { description: "앱에서 행사 시작 전날 알림을 보내 드려요." } : undefined);
    } catch (err) {
      setFavoriteLocal(eventId, !next);
      if (err instanceof ApiError && err.status === 401) goLogin();
      else toast.error(err instanceof ApiError ? err.message : "잠시 후 다시 시도해 주세요");
    } finally {
      setBusy(false);
    }
  }

  if (variant === "full") {
    return (
      <Button variant="outline" aria-pressed={on} onClick={toggle} disabled={busy} className="h-12 flex-1 rounded-full text-base">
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
      disabled={busy}
      className="inline-flex size-11 items-center justify-center rounded-full bg-background/90 shadow-sm backdrop-blur transition-transform active:scale-90"
    >
      <Heart className={cn("size-5", on ? "fill-brand text-brand" : "text-foreground")} />
    </button>
  );
}
