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
import { useIsApp } from "@/hooks/use-is-app";

// FN-071 로그아웃, FN-072 회원 탈퇴 (App Store 5.1.1(v))
export function AccountActions({ logout }: { logout: () => Promise<void> }) {
  const [pending, start] = useTransition();
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [done, setDone] = useState(false);

  // 탈퇴가 끝나도 창을 닫지 않고 "탈퇴되었습니다"로 바꾼 뒤, 확인을 누르면 로그아웃한다
  async function withdraw(e: React.MouseEvent) {
    e.preventDefault();
    setDeleting(true);
    try {
      await api("/api/me", { method: "DELETE" });
      setDone(true);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "잠시 후 다시 시도해 주세요");
    } finally {
      setDeleting(false);
    }
  }

  const isApp = useIsApp();

  // 화면을 통째로 새로 불러와 이전 이름·메뉴가 남지 않게 하고, 뒤로 가기로 마이페이지에 돌아오지 않게 한다.
  // 앱은 마이 탭 안이라 로그인 화면으로, 웹은 처음 화면으로 간다
  const leave = (flash?: string) =>
    start(async () => {
      await logout();
      if (flash) sessionStorage.setItem("flash", flash);
      window.location.replace(isApp ? "/login" : "/");
    });
  // "탈퇴되었습니다" 창이 닫히면(확인·Esc) 로그아웃한다
  const finish = () => leave();

  return (
    <div className="flex items-center justify-between">
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button variant="outline" size="lg" disabled={pending}>
            로그아웃
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>로그아웃하시겠습니까?</AlertDialogTitle>
            <AlertDialogDescription>관심 행사와 문의 내역은 다시 로그인하면 그대로 볼 수 있어요.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>취소</AlertDialogCancel>
            <AlertDialogAction
              disabled={pending}
              onClick={(e) => {
                e.preventDefault();
                leave("로그아웃되었습니다");
              }}
            >
              {pending ? "로그아웃하는 중…" : "로그아웃"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <AlertDialog open={open} onOpenChange={(v) => (done && !v ? finish() : setOpen(v))}>
        <AlertDialogTrigger asChild>
          <Button variant="link" size="lg" className="px-2.5 text-muted-foreground">
            회원 탈퇴
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          {done ? (
            <>
              <AlertDialogHeader>
                <AlertDialogTitle>탈퇴되었습니다</AlertDialogTitle>
                <AlertDialogDescription>그동안 이용해 주셔서 고마워요. 확인을 누르면 처음 화면으로 돌아가요.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogAction disabled={pending}>
                  확인
                </AlertDialogAction>
              </AlertDialogFooter>
            </>
          ) : (
            <>
              <AlertDialogHeader>
                <AlertDialogTitle>탈퇴하시겠습니까?</AlertDialogTitle>
                <AlertDialogDescription asChild>
                  <div>
                    <p>탈퇴하면 아래 정보가 바로 삭제되고 되돌릴 수 없어요.</p>
                    <ul className="mx-auto mt-2 w-fit list-disc pl-5 text-left sm:mx-0">
                      <li>관심 행사와 알림 설정</li>
                      <li>문의 내역과 첨부파일</li>
                      <li>로그인 연결 정보</li>
                    </ul>
                  </div>
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel disabled={deleting}>취소</AlertDialogCancel>
                <AlertDialogAction variant="destructive" disabled={deleting} onClick={withdraw}>
                  {deleting ? "탈퇴하는 중…" : "탈퇴하기"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </>
          )}
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
