import Link from "next/link";
import { Bell, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { mainNav } from "@/lib/nav";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-[1200px] items-center gap-6 px-4 md:h-16 md:px-6">
        <Link href="/" className="font-heading text-xl text-brand md:text-2xl">
          문화비축기지
        </Link>
        <nav aria-label="주 메뉴" className="hidden flex-1 md:block">
          <ul className="flex gap-6 text-[15px]">
            {mainNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="py-2 hover:text-brand">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <Button variant="ghost" size="icon-lg" aria-label="검색" asChild>
            <Link href="/search">
              <Search className="size-5" />
            </Link>
          </Button>
          <Button variant="ghost" size="icon-lg" aria-label="알림" asChild>
            <Link href="/my/notifications">
              <Bell className="size-5" />
            </Link>
          </Button>
          <ThemeToggle />
          <Button className="hidden h-10 rounded-full px-5 md:inline-flex" asChild>
            <Link href="/login">로그인</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
