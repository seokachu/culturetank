"use client";

import Link from "next/link";
import { Shield, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useIsApp } from "@/hooks/use-is-app";
import { useMe } from "@/hooks/use-me";

// FN-001 4번: 로그인 상태에 따라 "로그인" / "마이페이지", 관리자에게는 "관리자" 추가
export function UserNav() {
  const { loaded, user } = useMe();
  const isApp = useIsApp();
  if (!loaded) return <span className="hidden h-10 w-[68px] lg:inline-block" aria-hidden />;

  if (!user)
    return (
      <Button variant="ghost" className="hidden h-10 rounded-full px-3 text-[15px] font-bold lg:inline-flex" asChild>
        <Link href="/login">로그인</Link>
      </Button>
    );

  return (
    <div className="hidden items-center lg:flex">
      {user.role === "ADMIN" && !isApp && (
        <Button variant="ghost" size="icon-lg" aria-label="관리자" asChild>
          <Link href="/admin">
            <Shield className="size-5" />
          </Link>
        </Button>
      )}
      <Button variant="ghost" className="h-10 rounded-full" asChild>
        <Link href="/mypage">
          <User className="size-5" />
          <span className="max-w-24 truncate">{user.name ?? "마이페이지"}</span>
        </Link>
      </Button>
    </div>
  );
}

export function MobileUserLink({ onNavigate }: { onNavigate: () => void }) {
  const { user } = useMe();
  return (
    <Button className="h-11 flex-1 rounded-full" asChild>
      <Link href={user ? "/mypage" : "/login"} onClick={onNavigate}>
        {user ? "마이페이지" : "로그인"}
      </Link>
    </Button>
  );
}
