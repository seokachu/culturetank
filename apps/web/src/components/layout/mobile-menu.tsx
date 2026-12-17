"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { WebOnly } from "@/components/common/web-only";
import { siteNav } from "@/lib/nav";
import { MobileUserLink } from "@/components/layout/user-nav";
import { cn } from "@/lib/utils";

// FN-001 모바일: 햄버거 → 전체 메뉴 (Sheet가 포커스 가두기·스크롤 잠금 처리)
export function MobileMenu() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon-lg" aria-label="전체 메뉴 열기" className="lg:hidden">
          <Menu className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[85%] gap-0 overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="text-xl">전체 메뉴</SheetTitle>
        </SheetHeader>
        <nav aria-label="전체 메뉴" className="px-4 pb-8">
          {siteNav.map((group) => (
            <section key={group.label} className="border-b py-2 last:border-0">
              <h2 className="font-sans text-sm text-muted-foreground">
                <Link href={group.items[0].href} onClick={() => setOpen(false)} className="flex min-h-11 items-center">
                  {group.label}
                </Link>
              </h2>
              <ul>
                {group.items.map((item) => {
                  const active = pathname.startsWith(item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={cn("flex min-h-11 items-center text-lg", active && "font-semibold text-brand")}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
          <div className="flex gap-2 py-4">
            <MobileUserLink onNavigate={() => setOpen(false)} />
            <WebOnly>
              <Button variant="outline" className="h-11 rounded-full" asChild>
                <a href="/v1/index.html">
                  <History /> v1 보기
                </a>
              </Button>
            </WebOnly>
          </div>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
