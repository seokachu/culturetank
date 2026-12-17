"use client";

import Link from "next/link";
import { User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMe, useRefreshMe } from "@/hooks/use-me";

// FN-001 4번: 로그인 상태에 따라 "로그인" / "마이페이지" (관리자 화면은 로그인 직후와 마이페이지에서 들어간다)
export function UserNav() {
  useRefreshMe();
  const { loaded, user } = useMe();
  if (!loaded) return <span className="hidden h-10 w-[68px] lg:inline-block" aria-hidden />;

  if (!user)
    return (
      <Button variant="ghost" className="hidden h-10 rounded-full px-3 text-[15px] font-bold lg:inline-flex" asChild>
        <Link href="/login">로그인</Link>
      </Button>
    );

  return (
    <Button variant="ghost" className="hidden h-10 rounded-full lg:inline-flex" asChild>
      <Link href="/mypage">
        <User className="size-5" />
        <span className="max-w-24 truncate">{user.name ?? "마이페이지"}</span>
      </Link>
    </Button>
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
