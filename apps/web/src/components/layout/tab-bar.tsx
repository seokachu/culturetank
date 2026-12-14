"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, House, MapPin, User } from "lucide-react";
import { useIsApp } from "@/hooks/use-is-app";
import { cn } from "@/lib/utils";

// FN-001 앱 하단 탭 바 (홈 / 행사 / 오시는길 / 마이). 웹에서는 보이지 않는다.
const tabs = [
  { href: "/", label: "홈", icon: House },
  { href: "/event", label: "행사", icon: CalendarDays },
  { href: "/directions", label: "오시는길", icon: MapPin },
  { href: "/mypage", label: "마이", icon: User },
];

export function TabBar() {
  const pathname = usePathname();
  const isApp = useIsApp();
  if (!isApp) return null;

  return (
    <>
      <div className="h-16" aria-hidden />
      <nav aria-label="하단 탭" className="fixed inset-x-0 bottom-0 z-40 border-t bg-background pb-[env(safe-area-inset-bottom)]">
        <ul className="grid grid-cols-4">
          {tabs.map(({ href, label, icon: Icon }) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn("flex h-14 flex-col items-center justify-center gap-1 text-xs", active ? "text-brand" : "text-muted-foreground")}
                >
                  <Icon className="size-5" />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
