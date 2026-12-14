"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { ApiError, api } from "@/lib/api-client";

// FN-071 로그아웃, FN-072 회원 탈퇴 (App Store 5.1.1(v))
export function AccountActions({ logout }: { logout: () => Promise<void> }) {
  const [pending, start] = useTransition();
  const [deleting, setDeleting] = useState(false);

  async function withdraw() {
    setDeleting(true);
    try {
      await api("/api/me", { method: "DELETE" });
      sessionStorage.setItem("flash", "탈퇴가 완료되었습니다");
      start(() => logout());
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : "잠시 후 다시 시도해 주세요");
      setDeleting(false);
    }
  }

  return (
    <div className="flex items-center justify-between border-t pt-6">
      <Button variant="outline" className="h-11 rounded-full px-5" disabled={pending} onClick={() => start(() => logout())}>
        로그아웃
      </Button>
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button variant="link" className="h-11 text-muted-foreground">
            회원 탈퇴
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>정말 탈퇴할까요?</AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div>
                <p>탈퇴하면 아래 정보가 바로 삭제되고 되돌릴 수 없어요.</p>
                <ul className="mt-2 list-disc pl-5">
                  <li>관심 행사와 알림 설정</li>
                  <li>문의 내역과 첨부파일</li>
                  <li>로그인 연결 정보</li>
                </ul>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>취소</AlertDialogCancel>
            <AlertDialogAction variant="destructive" disabled={deleting} onClick={withdraw}>
              탈퇴하기
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
