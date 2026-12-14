"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { FileText, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { DeleteButton } from "@/components/common/delete-button";
import { ApiError, api, uploadFile } from "@/lib/api-client";

type NoticeValue = { id: number; title: string; content: string; isPinned: boolean; files: { id: string; fileName: string }[] };
type NewFile = { localId: string; name: string; attachmentId?: string; uploading: boolean };

// FN-091 공지 등록·수정 (API-100, API-101). 본문 에디터 종류는 미정 → 여러 줄 입력
export function NoticeForm({ notice, pinnedOthers }: { notice?: NoticeValue; pinnedOthers: number }) {
  const router = useRouter();
  const [title, setTitle] = useState(notice?.title ?? "");
  const [content, setContent] = useState(notice?.content ?? "");
  const [pinned, setPinned] = useState(notice?.isPinned ?? false);
  const [files, setFiles] = useState<NewFile[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const uploading = files.some((f) => f.uploading);

  async function addFiles(list: FileList | null) {
    for (const file of Array.from(list ?? [])) {
      if ((notice?.files.length ?? 0) + files.length >= 5) return setError("첨부파일은 5개까지예요");
      const localId = crypto.randomUUID();
      setFiles((f) => [...f, { localId, name: file.name, uploading: true }]);
      try {
        const done = await uploadFile(file, "NOTICE");
        setFiles((f) => f.map((x) => (x.localId === localId ? { ...x, uploading: false, attachmentId: done.attachmentId } : x)));
      } catch (e) {
        setFiles((f) => f.filter((x) => x.localId !== localId));
        setError(e instanceof ApiError ? e.message : "파일을 올리지 못했어요");
      }
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (pinned && !notice?.isPinned && pinnedOthers >= 3) return setError("고정 공지는 3개까지예요");
    setBusy(true);
    setError(null);
    const body = { title, content, isPinned: pinned, attachmentIds: files.flatMap((f) => (f.attachmentId ? [f.attachmentId] : [])) };
    try {
      if (notice) await api(`/api/admin/notices/${notice.id}`, { method: "PATCH", body });
      else await api("/api/admin/notices", { method: "POST", body });
      toast.success(notice ? "공지를 수정했어요" : "공지를 등록했어요");
      router.push("/admin/notice");
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "잠시 후 다시 시도해 주세요");
      setBusy(false);
    }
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
        <p className="mt-1 text-sm text-muted-foreground">빈 줄로 문단을 나눠요.</p>
      </div>
      <div className="flex items-center gap-3">
        <Switch id="pinned" checked={pinned} onCheckedChange={setPinned} />
        <Label htmlFor="pinned">상단 고정 (다른 고정 공지 {pinnedOthers}/3)</Label>
      </div>
      <div>
        <Label htmlFor="files" className="mb-2">첨부파일 (최대 5개, 각 10MB · jpg, png, pdf, hwp, docx)</Label>
        <Input id="files" type="file" multiple accept=".jpg,.jpeg,.png,.pdf,.hwp,.docx" className="h-11 pt-2" onChange={(e) => { void addFiles(e.target.files); e.target.value = ""; }} />
        <ul className="mt-2 space-y-1 text-sm">
          {notice?.files.map((f) => (
            <li key={f.id} className="flex items-center gap-2 text-muted-foreground">
              <FileText className="size-4" /> {f.fileName}
            </li>
          ))}
          {files.map((f) => (
            <li key={f.localId} className="flex items-center gap-2">
              {f.uploading ? <Loader2 className="size-4 animate-spin" /> : <FileText className="size-4" />} {f.name}
              <button type="button" aria-label={`${f.name} 빼기`} onClick={() => setFiles((l) => l.filter((x) => x.localId !== f.localId))}>
                <X className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <Button type="submit" disabled={busy || uploading} className="h-11 rounded-full px-6">
          {notice ? "수정 저장" : "등록"}
        </Button>
        <Button type="button" variant="outline" className="h-11 rounded-full px-6" onClick={() => router.back()}>
          취소
        </Button>
        {notice && (
          <div className="ml-auto">
            <DeleteButton endpoint={`/api/admin/notices/${notice.id}`} redirectTo="/admin/notice" label="공지" />
          </div>
        )}
      </div>
    </form>
  );
}
