import Link from "next/link";
import { Search, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { DesktopNav } from "@/components/layout/desktop-nav";
import { MobileMenu } from "@/components/layout/mobile-menu";

// 로그인 연결 전이라 "로그인" 버튼과 마이페이지 아이콘을 함께 보여준다 (FN-001 4번은 Auth.js 연결 후)
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex h-14 max-w-[1200px] items-center gap-4 px-4 lg:h-16 lg:gap-8 lg:px-6">
        <Link href="/" className="shrink-0 font-heading text-xl text-brand lg:text-2xl">
          문화비축기지
        </Link>
        <DesktopNav />
        <div className="ml-auto flex items-center">
          <Button variant="ghost" size="icon-lg" aria-label="검색" asChild>
            <Link href="/search">
              <Search className="size-5" />
            </Link>
          </Button>
          <ThemeToggle />
          <Button variant="ghost" size="icon-lg" aria-label="마이페이지" className="hidden lg:inline-flex" asChild>
            <Link href="/mypage">
              <User className="size-5" />
            </Link>
          </Button>
          <Button className="ml-2 hidden h-10 rounded-full px-5 lg:inline-flex" asChild>
            <Link href="/login">로그인</Link>
          </Button>
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
