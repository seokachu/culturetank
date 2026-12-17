"use client";

import { postToApp } from "@/lib/app-bridge";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { FileText, Loader2, Paperclip, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { inquiryCategoryColor, inquiryCategoryKeys, inquiryCategoryLabel } from "@/lib/labels";
import { inquiryCreateInput, inquiryInput } from "@/lib/validation";
import { ApiError, api, goLogin, uploadFile } from "@/lib/api-client";
import { cn } from "@/lib/utils";

const MAX_FILES = 3;
const MAX_SIZE = 10 * 1024 * 1024;
const ALLOWED = ["image/jpeg", "image/png", "application/pdf"];

type Errors = Partial<Record<"category" | "title" | "content" | "files" | "agree", string>>;

export type InquiryDefaults = { category?: string; title?: string; content?: string };
type Uploaded = { localId: string; name: string; size: number; attachmentId?: string; uploading: boolean };

// FN-060 문의 등록 / FN-062 수정 공용 폼 (API-040, API-041, API-044)
export function InquiryForm({ defaults, mode = "create", inquiryId }: { defaults?: InquiryDefaults; mode?: "create" | "edit"; inquiryId?: number }) {
  const router = useRouter();
  const [category, setCategory] = useState(defaults?.category ?? "");
  const [title, setTitle] = useState(defaults?.title ?? "");
  const [content, setContent] = useState(defaults?.content ?? "");
  const [files, setFiles] = useState<Uploaded[]>([]);
  // 등록 버튼을 여러 번 눌러도 문의가 하나만 생기도록 (FN-060 완료 조건)
  const idempotencyKey = useMemo(() => crypto.randomUUID(), []);
  const uploading = files.some((f) => f.uploading);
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

  async function addFiles(list: FileList | null) {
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
    // 고르자마자 바로 올린다 (FN-060 처리 흐름 1)
    for (const file of picked) {
      const localId = crypto.randomUUID();
      setFiles((f) => [...f, { localId, name: file.name, size: file.size, uploading: true }]);
      try {
        const done = await uploadFile(file, "INQUIRY");
        setFiles((f) => f.map((x) => (x.localId === localId ? { ...x, uploading: false, attachmentId: done.attachmentId } : x)));
      } catch (err) {
        setFiles((f) => f.filter((x) => x.localId !== localId));
        if (err instanceof ApiError && err.status === 401) return goLogin();
        setErrors((e) => ({ ...e, files: err instanceof ApiError ? err.message : "파일을 올리지 못했어요" }));
      }
    }
  }

  function removeFile(f: Uploaded) {
    setFiles((list) => list.filter((x) => x.localId !== f.localId));
    if (f.attachmentId) void api(`/api/uploads/${f.attachmentId}`, { method: "DELETE" }).catch(() => {});
  }

  function validate(): Errors {
    const body = { category, title, content, attachmentIds: [], agreePrivacy: agree };
    const r = (mode === "edit" ? inquiryInput : inquiryCreateInput).safeParse(body);
    if (r.success) return {};
    const e: Errors = {};
    for (const issue of r.error.issues) {
      const key = String(issue.path[0]) === "agreePrivacy" ? "agree" : (String(issue.path[0]) as keyof Errors);
      e[key] ??= issue.message;
    }
    return e;
  }

  async function onSubmit(ev: React.FormEvent) {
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
    const attachmentIds = files.flatMap((f) => (f.attachmentId ? [f.attachmentId] : []));
    try {
      if (mode === "edit" && inquiryId) {
        await api(`/api/inquiries/${inquiryId}`, { method: "PATCH", body: { category, title, content } });
        sessionStorage.setItem("flash", "문의를 수정했어요");
        router.push(`/mypage/inquiry/${inquiryId}`);
      } else {
        const res = await api<{ id: number }>("/api/inquiries", {
          method: "POST",
          body: { category, title, content, attachmentIds, agreePrivacy: agree },
          headers: { "Idempotency-Key": idempotencyKey },
        });
        toast.success("문의가 접수되었습니다");
        postToApp("REQUEST_PUSH"); // 답변 알림(FN-083)
        router.push(`/mypage/inquiry/${res.id}`);
      }
      router.refresh();
    } catch (err) {
      setSubmitting(false);
      if (err instanceof ApiError) {
        if (err.status === 401) return goLogin();
        if (err.field) setErrors({ [err.field === "agreePrivacy" ? "agree" : err.field]: err.message });
        else toast.error(err.message);
      } else toast.error("잠시 후 다시 시도해 주세요");
    }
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
        <legend className="mb-3 text-lg font-bold">
          분류 <span className="text-destructive">*</span>
        </legend>
        <div className="flex flex-wrap gap-2">
          {inquiryCategoryKeys.map((c, i) => (
            <label
              key={c}
              className={cn(
                "inline-flex h-11 cursor-pointer items-center rounded-full border bg-card px-5 font-bold has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
                category === c ? cn(inquiryCategoryColor[c], "text-[#111]") : "hover:bg-accent hover:text-accent-foreground",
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
              {inquiryCategoryLabel[c]}
            </label>
          ))}
        </div>
        {errorText("category")}
      </fieldset>

      <div>
        <Label htmlFor="title" className="mb-2 text-lg font-bold">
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
          className="h-13 text-base!"
          placeholder="2~50자"
        />
        {errorText("title")}
      </div>

      <div>
        <div className="mb-2 flex items-end justify-between">
          <Label htmlFor="content" className="text-lg font-bold">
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
          className="py-3 text-base!"
          placeholder="날짜, 인원, 원하는 공간 등을 자세히 적어 주시면 빨리 답변드릴 수 있어요."
        />
        {errorText("content")}
      </div>

      {mode === "create" && (
      <div>
        <p className="mb-2 text-lg font-bold">첨부파일</p>
        <label className="flex h-14 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed bg-card font-semibold hover:bg-accent hover:text-accent-foreground has-focus-visible:ring-3 has-focus-visible:ring-ring/50">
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
            {files.map((f) => (
              <li key={f.localId} className="flex items-center gap-2 rounded-xl border bg-card px-4 py-2 text-sm">
                {f.uploading ? <Loader2 className="size-4 shrink-0 animate-spin" aria-label="올리는 중" /> : <FileText className="size-4 shrink-0" aria-hidden />}
                <span className="flex-1 truncate">{f.name}</span>
                <span className="text-muted-foreground">{(f.size / 1024).toFixed(0)}KB</span>
                <button
                  type="button"
                  onClick={() => removeFile(f)}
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

      )}

      {mode === "create" && (
        <div className="rounded-2xl border bg-muted p-5">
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

      <Button type="submit" disabled={submitting || uploading} className="h-16 w-full rounded-full text-lg">
        {uploading ? "파일 올리는 중…" : submitting ? "보내는 중…" : mode === "edit" ? "수정하기" : "문의 등록"}
      </Button>
    </form>
  );
}
