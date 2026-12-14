"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { DeleteInquiryButton } from "@/components/mypage/delete-inquiry-button";
import { notices, type Notice } from "@/lib/sample-data";

// FN-091 공지 등록·수정 (본문 에디터 종류는 미정 → 지금은 여러 줄 입력)
export function NoticeForm({ notice }: { notice?: Notice }) {
  const router = useRouter();
  const [title, setTitle] = useState(notice?.title ?? "");
  const [content, setContent] = useState(notice?.content.join("\n\n") ?? "");
  const [pinned, setPinned] = useState(notice?.pinned ?? false);
  const [error, setError] = useState<string | null>(null);
  const pinnedCount = notices.filter((n) => n.pinned && n.id !== notice?.id).length;

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (title.trim().length < 2 || title.length > 100) return setError("제목은 2~100자로 입력해 주세요");
    if (!content.trim()) return setError("본문을 입력해 주세요");
    if (pinned && pinnedCount >= 3) return setError("고정 공지는 3개까지예요");
    toast.success(notice ? "공지를 수정했어요" : "공지를 등록했어요");
    router.push("/admin/notice");
  }

  return (
    <form onSubmit={onSubmit} noValidate className="max-w-3xl space-y-6">
      <div>
        <Label htmlFor="title" className="mb-2">제목</Label>
        <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={100} className="h-11" />
      </div>
      <div>
        <Label htmlFor="content" className="mb-2">본문</Label>
        <Textarea id="content" value={content} onChange={(e) => setContent(e.target.value)} rows={12} />
      </div>
      <div className="flex items-center gap-3">
        <Switch id="pinned" checked={pinned} onCheckedChange={setPinned} />
        <Label htmlFor="pinned">상단 고정 (현재 {pinnedCount}/3)</Label>
      </div>
      <div>
        <Label htmlFor="files" className="mb-2">첨부파일 (최대 5개, 각 10MB)</Label>
        <Input id="files" type="file" multiple className="h-11 pt-2" />
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <Button type="submit" className="h-11 rounded-full px-6">
          {notice ? "수정 저장" : "등록"}
        </Button>
        <Button type="button" variant="outline" className="h-11 rounded-full px-6" onClick={() => router.back()}>
          취소
        </Button>
        {notice && (
          <div className="ml-auto">
            <DeleteInquiryButton redirectTo="/admin/notice" label="공지" />
          </div>
        )}
      </div>
    </form>
  );
}
