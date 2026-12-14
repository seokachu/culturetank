"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { siteNav } from "@/lib/nav";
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
      <SheetContent side="right" className="w-[85%] overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="font-heading text-xl font-normal text-brand">전체 메뉴</SheetTitle>
        </SheetHeader>
        <nav aria-label="전체 메뉴" className="px-4">
          {siteNav.map((group) => (
            <section key={group.label} className="border-b py-4 last:border-0">
              <h2 className="mb-2 font-heading text-base text-muted-foreground">{group.label}</h2>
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
            <Button className="h-11 flex-1 rounded-full" asChild>
              <Link href="/login" onClick={() => setOpen(false)}>
                로그인
              </Link>
            </Button>
            <Button variant="outline" className="h-11 rounded-full" asChild>
              <Link href="/v1/index.html">
                <History /> v1 보기
              </Link>
            </Button>
          </div>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
