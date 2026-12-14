"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

// FN-094 답변 등록·수정 (등록 시 FN-083 알림 발송, 수정 시 재발송 없음)
export function AnswerForm({ initial }: { initial?: string }) {
  const router = useRouter();
  const [value, setValue] = useState(initial ?? "");
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (value.trim().length < 10 || value.length > 2000) return setError("답변은 10~2000자로 입력해 주세요");
        toast.success(initial ? "답변을 수정했어요" : "답변을 등록하고 알림을 보냈어요");
        router.push("/admin/inquiry");
      }}
      className="space-y-3"
    >
      <div className="flex items-end justify-between">
        <Label htmlFor="answer" className="text-base">
          {initial ? "답변 수정" : "답변 작성"}
        </Label>
        <span className="text-sm text-muted-foreground tabular-nums">{value.length} / 2000</span>
      </div>
      <Textarea id="answer" value={value} onChange={(e) => setValue(e.target.value)} rows={8} maxLength={2000} aria-invalid={!!error} />
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" className="h-11 rounded-full px-6">
        {initial ? "수정 저장" : "답변 등록"}
      </Button>
    </form>
  );
}
