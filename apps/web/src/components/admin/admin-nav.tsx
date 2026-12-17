"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, CircleHelp, LayoutDashboard, Megaphone, MessageSquareText } from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/admin", label: "대시보드", icon: LayoutDashboard },
  { href: "/admin/notice", label: "공지 관리", icon: Megaphone },
  { href: "/admin/event", label: "행사 관리", icon: CalendarDays },
  { href: "/admin/faq", label: "FAQ 관리", icon: CircleHelp },
  { href: "/admin/inquiry", label: "문의 관리", icon: MessageSquareText },
];

export function AdminNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav aria-label="관리자 메뉴">
      <ul className="space-y-1">
        {links.map(({ href, label, icon: Icon }) => {
          const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
          return (
            <li key={href}>
              <Link
                href={href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn("flex h-11 items-center gap-3 rounded-full border border-transparent px-4 font-bold", active ? "border-[#111] bg-primary text-primary-foreground" : "hover:bg-muted")}
              >
                <Icon className="size-5" aria-hidden />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
