import Link from "next/link";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AppBack } from "@/components/layout/app-back";
import { DesktopNav } from "@/components/layout/desktop-nav";
import { MobileMenu } from "@/components/layout/mobile-menu";
import { UserNav } from "@/components/layout/user-nav";
import "./site-header.css";

// 로고(왼쪽) · 대메뉴(가운데) · 도구와 오시는길(오른쪽)
export function SiteHeader() {
  return (
    <header data-site-header>
      <div data-start>
        <AppBack />
        <Link href="/" data-logo>
          문화비축기지
        </Link>
      </div>
      <DesktopNav />
      <div data-tools>
        <Button variant="ghost" size="icon-lg" aria-label="검색" asChild>
          <Link href="/search">
            <Search className="size-5" />
          </Link>
        </Button>
        <UserNav />
        <Link href="/directions" data-cta>
          오시는길
        </Link>
        <MobileMenu />
      </div>
    </header>
  );
}
