"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ApiError, api } from "@/lib/api-client";

type Result = { found: number; created: number; updated: number; limited: boolean; failed: string[] };

// FN-096, FN-097: 매일 자동으로 가져오지만, 바로 반영하고 싶을 때 누른다 (API-113)
export function SyncEventsButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function onClick() {
    setBusy(true);
    try {
      const r = await api<Result>("/api/admin/events/sync", { method: "POST" });
      toast.success(r.created || r.updated ? `새 소식 ${r.created}개, 바뀐 소식 ${r.updated}개를 가져왔어요` : "새로 가져올 행사·공지가 없어요", {
        description: r.failed.length
          ? `${r.failed.join(", ")}은 받지 못했어요. 잠시 후 다시 시도해 주세요`
          : r.limited
            ? "서울시 인증키가 없어 최근 5개까지만 확인했어요"
            : undefined,
      });
      router.refresh();
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : "잠시 후 다시 시도해 주세요");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button type="button" variant="outline" disabled={busy} onClick={onClick} className="h-10 rounded-full px-4">
      <RefreshCw className={busy ? "animate-spin" : undefined} /> {busy ? "가져오는 중" : "행사·공지 가져오기"}
    </Button>
  );
}
