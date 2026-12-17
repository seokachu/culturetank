import Link from "next/link";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { DesktopNav } from "@/components/layout/desktop-nav";
import { MobileMenu } from "@/components/layout/mobile-menu";
import { UserNav } from "@/components/layout/user-nav";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex h-14 max-w-[1200px] items-center gap-4 px-4 lg:h-16 lg:gap-8 lg:px-6">
        <Link href="/" className="shrink-0 font-heading text-[1.35rem] text-brand lg:text-[1.75rem]">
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
          <UserNav />
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
