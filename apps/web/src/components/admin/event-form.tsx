"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ImagePlus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DeleteInquiryButton } from "@/components/mypage/delete-inquiry-button";
import type { ParkEvent } from "@/lib/sample-data";

// FN-092 행사 등록·수정
export function EventForm({ event }: { event?: ParkEvent }) {
  const router = useRouter();
  const [preview, setPreview] = useState(event?.image ?? "");
  const [error, setError] = useState<string | null>(null);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const title = String(f.get("title")).trim();
    const start = String(f.get("startDate"));
    const end = String(f.get("endDate"));
    if (title.length < 2) return setError("제목은 2~100자로 입력해 주세요");
    if (!start || !end) return setError("기간을 입력해 주세요");
    if (end < start) return setError("종료일은 시작일과 같거나 뒤여야 해요");
    if (!String(f.get("place")).trim()) return setError("장소를 입력해 주세요");
    toast.success(event ? "행사를 수정했어요" : "행사를 등록했어요");
    router.push("/admin/event");
  }

  const field = (name: keyof ParkEvent, label: string, props: React.ComponentProps<typeof Input> = {}) => (
    <div>
      <Label htmlFor={name} className="mb-2">
        {label}
      </Label>
      <Input id={name} name={name} defaultValue={event ? String(event[name]) : ""} className="h-11" {...props} />
    </div>
  );

  return (
    <form onSubmit={onSubmit} noValidate className="grid max-w-4xl gap-8 lg:grid-cols-[280px_1fr]">
      <div>
        <p className="mb-2 text-sm font-medium">대표 이미지</p>
        <label className="relative flex aspect-[4/3] cursor-pointer items-center justify-center overflow-hidden rounded-2xl border border-dashed hover:border-brand has-focus-visible:ring-3 has-focus-visible:ring-ring/50">
          {preview ? (
            <Image src={preview} alt="대표 이미지 미리보기" fill className="object-cover" unoptimized={preview.startsWith("blob:")} />
          ) : (
            <span className="flex flex-col items-center gap-2 text-sm text-muted-foreground">
              <ImagePlus className="size-6" /> jpg·png·webp, 5MB
            </span>
          )}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) setPreview(URL.createObjectURL(file));
            }}
          />
        </label>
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
            본문
          </Label>
          <Textarea id="content" name="content" rows={8} defaultValue={event?.content.join("\n\n")} />
        </div>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <div className="flex gap-2">
          <Button type="submit" className="h-11 rounded-full px-6">
            {event ? "수정 저장" : "등록"}
          </Button>
          <Button type="button" variant="outline" className="h-11 rounded-full px-6" onClick={() => router.back()}>
            취소
          </Button>
          {event && (
            <div className="ml-auto">
              <DeleteInquiryButton redirectTo="/admin/event" label={`행사(관심 등록 ${event.favoriteCount}명)`} />
            </div>
          )}
        </div>
      </div>
    </form>
  );
}
