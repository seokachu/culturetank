"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ImagePlus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DeleteButton } from "@/components/common/delete-button";
import { ApiError, api, uploadFile } from "@/lib/api-client";

type EventValue = {
  id: number;
  title: string;
  startDate: string;
  endDate: string;
  time: string | null;
  place: string;
  target: string | null;
  fee: string | null;
  contact: string | null;
  imageUrl: string | null;
  content: string;
  favoriteCount: number;
};

const fields = ["title", "startDate", "endDate", "time", "place", "target", "fee", "contact", "content"] as const;

// FN-092 행사 등록·수정 (API-110, API-111). 대표 이미지는 공개 버킷에 올린다.
export function EventForm({ event }: { event?: EventValue }) {
  const router = useRouter();
  const [imageUrl, setImageUrl] = useState(event?.imageUrl ?? "");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<{ message: string; field?: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function onImage(file?: File) {
    if (!file) return;
    setUploading(true);
    try {
      const done = await uploadFile(file, "EVENT_IMAGE");
      setImageUrl(done.url ?? "");
    } catch (e) {
      setError({ message: e instanceof ApiError ? e.message : "이미지를 올리지 못했어요", field: "imageUrl" });
    } finally {
      setUploading(false);
    }
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const body = Object.fromEntries(fields.map((k) => [k, String(f.get(k) ?? "")]));
    setBusy(true);
    setError(null);
    try {
      if (event) await api(`/api/admin/events/${event.id}`, { method: "PATCH", body: { ...body, imageUrl } });
      else await api("/api/admin/events", { method: "POST", body: { ...body, imageUrl } });
      toast.success(event ? "행사를 수정했어요" : "행사를 등록했어요");
      router.push("/admin/event");
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? { message: err.message, field: err.field } : { message: "잠시 후 다시 시도해 주세요" });
      setBusy(false);
      if (err instanceof ApiError && err.field) document.getElementById(err.field)?.focus();
    }
  }

  const field = (name: (typeof fields)[number], label: string, props: React.ComponentProps<typeof Input> = {}) => (
    <div>
      <Label htmlFor={name} className="mb-2">
        {label}
      </Label>
      <Input id={name} name={name} defaultValue={event ? String(event[name] ?? "") : ""} aria-invalid={error?.field === name} className="h-11" {...props} />
    </div>
  );

  return (
    <form onSubmit={onSubmit} noValidate className="grid max-w-4xl gap-8 lg:grid-cols-[280px_1fr]">
      <div>
        <p className="mb-2 text-sm font-medium">대표 이미지</p>
        <label className="relative flex aspect-[4/3] cursor-pointer items-center justify-center overflow-hidden rounded-2xl border border-dashed hover:bg-accent hover:text-accent-foreground has-focus-visible:ring-3 has-focus-visible:ring-ring/50">
          {imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- 업로드 직후 미리보기
            <img src={imageUrl} alt="대표 이미지 미리보기" className="absolute inset-0 size-full object-cover" />
          ) : (
            <span className="flex flex-col items-center gap-2 text-sm text-muted-foreground">
              <ImagePlus className="size-6" /> jpg·png·webp, 5MB
            </span>
          )}
          {uploading && (
            <span className="absolute inset-0 flex items-center justify-center bg-background/70">
              <Loader2 className="size-6 animate-spin" aria-label="올리는 중" />
            </span>
          )}
          <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => onImage(e.target.files?.[0])} />
        </label>
        {imageUrl && (
          <button type="button" className="mt-2 text-sm text-muted-foreground underline" onClick={() => setImageUrl("")}>
            이미지 빼기 (기본 이미지 사용)
          </button>
        )}
      </div>
      <div className="space-y-5">
        {field("title", "제목", { maxLength: 100 })}
        <div className="grid grid-cols-2 gap-3">
          {field("startDate", "시작일", { type: "date" })}
          {field("endDate", "종료일", { type: "date" })}
        </div>
        {field("time", "시간", { placeholder: "예: 매주 토 14:00~16:00" })}
        {field("place", "장소", { maxLength: 50 })}
        <div className="grid gap-3 sm:grid-cols-3">
          {field("target", "대상")}
          {field("fee", "요금")}
          {field("contact", "문의처")}
        </div>
        <div>
          <Label htmlFor="content" className="mb-2">
            본문 (첫 문단이 요약으로 쓰여요)
          </Label>
          <Textarea id="content" name="content" rows={8} defaultValue={event?.content} aria-invalid={error?.field === "content"} />
        </div>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error.message}
          </p>
        )}
        <div className="flex gap-2">
          <Button type="submit" disabled={busy || uploading} className="h-11 rounded-full px-6">
            {event ? "수정 저장" : "등록"}
          </Button>
          <Button type="button" variant="outline" className="h-11 rounded-full px-6" onClick={() => router.back()}>
            취소
          </Button>
          {event && (
            <div className="ml-auto">
              <DeleteButton
                endpoint={`/api/admin/events/${event.id}`}
                redirectTo="/admin/event"
                label="행사"
                description={event.favoriteCount > 0 ? `관심 등록한 회원 ${event.favoriteCount}명이 있어요. 삭제하면 되돌릴 수 없어요.` : undefined}
              />
            </div>
          )}
        </div>
      </div>
    </form>
  );
}
