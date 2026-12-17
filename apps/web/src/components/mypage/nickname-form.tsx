"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Pencil } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { setNameLocal } from "@/hooks/use-me";
import { ApiError, api } from "@/lib/api-client";
import { NICKNAME_MAX, nicknameInput } from "@/lib/validation";

// FN-074 닉네임 변경
export function NicknameForm({ name }: { name: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(name);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const input = nicknameInput.safeParse({ name: value });
    if (!input.success) return setError(input.error.issues[0].message);
    if (input.data.name === name) return setOpen(false);
    setBusy(true);
    try {
      await api("/api/me", { method: "PATCH", body: input.data });
      setNameLocal(input.data.name); // 헤더의 이름
      router.refresh();
      toast("닉네임을 바꿨어요");
      setOpen(false);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "잠시 후 다시 시도해 주세요");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        setValue(name);
        setError("");
      }}
    >
      <DialogTrigger
        aria-label="닉네임 변경"
        title="닉네임 변경"
        className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-[#111] bg-white text-[#111] transition hover:bg-pop-yellow"
      >
        <Pencil className="size-4" strokeWidth={2.5} />
      </DialogTrigger>
      <DialogContent className="rounded-2xl p-6">
        <DialogHeader>
          <DialogTitle className="text-2xl">닉네임 변경</DialogTitle>
          <DialogDescription>한글·영문·숫자로 2~{NICKNAME_MAX}자까지 쓸 수 있어요.</DialogDescription>
        </DialogHeader>
        <form onSubmit={save} noValidate>
          <Label htmlFor="nickname" className="sr-only">
            닉네임
          </Label>
          <Input
            id="nickname"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setError("");
            }}
            autoComplete="nickname"
            aria-invalid={!!error}
            aria-describedby={error ? "nickname-error" : undefined}
            className="h-12 text-base!"
          />
          {error && (
            <p id="nickname-error" role="alert" className="mt-2 text-sm font-semibold text-destructive">
              {error}
            </p>
          )}
          <Button type="submit" disabled={busy} className="mt-5 h-12 w-full rounded-full text-base">
            {busy ? "저장 중…" : "저장"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
