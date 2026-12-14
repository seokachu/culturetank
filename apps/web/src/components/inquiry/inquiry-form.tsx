"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FileText, Paperclip, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { inquiryCategories } from "@/lib/sample-data";
import { cn } from "@/lib/utils";

const MAX_FILES = 3;
const MAX_SIZE = 10 * 1024 * 1024;
const ALLOWED = ["image/jpeg", "image/png", "application/pdf"];

type Errors = Partial<Record<"category" | "title" | "content" | "files" | "agree", string>>;

export type InquiryDefaults = { category?: string; title?: string; content?: string };

// FN-060 문의 등록 / FN-062 수정 공용 폼. 서버 연결 전이라 검증과 화면 흐름만 동작한다.
export function InquiryForm({ defaults, mode = "create" }: { defaults?: InquiryDefaults; mode?: "create" | "edit" }) {
  const router = useRouter();
  const [category, setCategory] = useState(defaults?.category ?? "");
  const [title, setTitle] = useState(defaults?.title ?? "");
  const [content, setContent] = useState(defaults?.content ?? "");
  const [files, setFiles] = useState<File[]>([]);
  const [agree, setAgree] = useState(mode === "edit");
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const dirty = title !== (defaults?.title ?? "") || content !== (defaults?.content ?? "") || files.length > 0;

  // 작성 중 이탈 경고 (FN-060 처리 흐름 4)
  useEffect(() => {
    if (!dirty || submitting) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty, submitting]);

  function addFiles(list: FileList | null) {
    if (!list) return;
    const picked = Array.from(list);
    const bad = picked.find((f) => !ALLOWED.includes(f.type) || f.size > MAX_SIZE);
    if (bad) {
      setErrors((e) => ({ ...e, files: "jpg, png, pdf 파일만 10MB까지 올릴 수 있어요" }));
      return;
    }
    if (files.length + picked.length > MAX_FILES) {
      setErrors((e) => ({ ...e, files: `파일은 ${MAX_FILES}개까지 올릴 수 있어요` }));
      return;
    }
    setErrors((e) => ({ ...e, files: undefined }));
    setFiles((f) => [...f, ...picked]);
  }

  function validate(): Errors {
    const e: Errors = {};
    if (!category) e.category = "분류를 골라 주세요";
    if (title.trim().length < 2 || title.trim().length > 50) e.title = "제목은 2~50자로 입력해 주세요";
    if (content.trim().length < 10 || content.length > 2000) e.content = "내용은 10~2000자로 입력해 주세요";
    if (!agree) e.agree = "개인정보 수집·이용에 동의해 주세요";
    return e;
  }

  function onSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    if (submitting) return;
    const e = validate();
    setErrors(e);
    const first = Object.keys(e)[0];
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus();
      return;
    }
    setSubmitting(true);
    // TODO(API-040): idempotency key와 함께 등록 요청
    setTimeout(() => {
      toast.success(mode === "edit" ? "문의를 수정했어요" : "문의가 접수되었습니다");
      router.push("/mypage/inquiry/3");
    }, 600);
  }

  const errorText = (key: keyof Errors) =>
    errors[key] && (
      <p id={`${key}-error`} role="alert" className="mt-1.5 text-sm text-destructive">
        {errors[key]}
      </p>
    );

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="space-y-8">
      <fieldset>
        <legend className="mb-3 font-semibold">
          분류 <span className="text-destructive">*</span>
        </legend>
        <div className="flex flex-wrap gap-2">
          {inquiryCategories.map((c, i) => (
            <label
              key={c}
              className={cn(
                "inline-flex h-11 cursor-pointer items-center rounded-full border px-5 has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
                category === c ? "border-primary bg-primary text-primary-foreground" : "hover:border-brand",
              )}
            >
              <input
                type="radio"
                name="category"
                value={c}
                checked={category === c}
                onChange={() => setCategory(c)}
                className="sr-only"
                data-field={i === 0 ? "category" : undefined}
                aria-describedby={errors.category ? "category-error" : undefined}
              />
              {c}
            </label>
          ))}
        </div>
        {errorText("category")}
      </fieldset>

      <div>
        <Label htmlFor="title" className="mb-2 text-base">
          제목 <span className="text-destructive">*</span>
        </Label>
        <Input
          id="title"
          data-field="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={50}
          aria-invalid={!!errors.title}
          aria-describedby={errors.title ? "title-error" : undefined}
          className="h-12 text-base"
          placeholder="2~50자"
        />
        {errorText("title")}
      </div>

      <div>
        <div className="mb-2 flex items-end justify-between">
          <Label htmlFor="content" className="text-base">
            내용 <span className="text-destructive">*</span>
          </Label>
          <span className="text-sm text-muted-foreground tabular-nums" aria-live="polite">
            {content.length} / 2000
          </span>
        </div>
        <Textarea
          id="content"
          data-field="content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          maxLength={2000}
          rows={8}
          aria-invalid={!!errors.content}
          aria-describedby={errors.content ? "content-error" : undefined}
          className="text-base"
          placeholder="날짜, 인원, 원하는 공간 등을 자세히 적어 주시면 빨리 답변드릴 수 있어요."
        />
        {errorText("content")}
      </div>

      <div>
        <p className="mb-2 font-semibold">첨부파일</p>
        <label className="flex h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed hover:border-brand hover:text-brand has-focus-visible:ring-3 has-focus-visible:ring-ring/50">
          <Paperclip className="size-4" aria-hidden />
          파일 선택 (jpg·png·pdf, 최대 3개, 각 10MB)
          <input
            type="file"
            multiple
            accept=".jpg,.jpeg,.png,.pdf"
            className="sr-only"
            data-field="files"
            onChange={(e) => {
              addFiles(e.target.files);
              e.target.value = "";
            }}
          />
        </label>
        {errorText("files")}
        {files.length > 0 && (
          <ul className="mt-3 space-y-2">
            {files.map((f, i) => (
              <li key={`${f.name}-${i}`} className="flex items-center gap-2 rounded-xl bg-muted px-4 py-2 text-sm">
                <FileText className="size-4 shrink-0" aria-hidden />
                <span className="flex-1 truncate">{f.name}</span>
                <span className="text-muted-foreground">{(f.size / 1024).toFixed(0)}KB</span>
                <button
                  type="button"
                  onClick={() => setFiles((list) => list.filter((_, j) => j !== i))}
                  aria-label={`${f.name} 삭제`}
                  className="inline-flex size-9 items-center justify-center rounded-full hover:bg-background"
                >
                  <X className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {mode === "create" && (
        <div className="rounded-2xl bg-muted p-5">
          <p className="text-sm leading-relaxed text-muted-foreground">
            수집 항목: 이름, 이메일, 문의 내용 · 목적: 문의 답변 · 보관: 답변 완료 후 1년 또는 회원 탈퇴 시까지
          </p>
          <div className="mt-3 flex items-center gap-2">
            <Checkbox
              id="agree"
              data-field="agree"
              checked={agree}
              onCheckedChange={(v) => setAgree(v === true)}
              aria-invalid={!!errors.agree}
              aria-describedby={errors.agree ? "agree-error" : undefined}
              className="size-5"
            />
            <Label htmlFor="agree" className="text-[15px]">
              개인정보 수집·이용에 동의합니다 <span className="text-destructive">*</span>
            </Label>
          </div>
          {errorText("agree")}
        </div>
      )}

      <Button type="submit" disabled={submitting} className="h-14 w-full rounded-full text-base">
        {submitting ? "보내는 중…" : mode === "edit" ? "수정하기" : "문의 등록"}
      </Button>
    </form>
  );
}
