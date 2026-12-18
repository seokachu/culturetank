"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Heart, MessageSquareText, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";

export const mypageLinks = [
  { href: "/mypage", label: "내 정보", icon: UserRound },
  { href: "/mypage/inquiry", label: "내 문의", icon: MessageSquareText },
  { href: "/mypage/favorite", label: "관심 행사", icon: Heart },
  { href: "/mypage/notification", label: "알림 설정", icon: Bell },
];

export function MypageNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="마이페이지 메뉴" className="-mx-[18px] overflow-x-auto px-[18px] [scrollbar-width:none] md:mx-0 md:px-0 [&::-webkit-scrollbar]:hidden">
      <ul className="flex gap-2 md:flex-col md:gap-2">
        {mypageLinks.map(({ href, label, icon: Icon }) => {
          const active = href === "/mypage" ? pathname === href : pathname.startsWith(href);
          return (
            <li key={href} className="shrink-0">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-11 items-center gap-2 rounded-full border px-4 font-bold",
                  active ? "bg-primary text-primary-foreground" : "bg-card hover:bg-accent hover:text-accent-foreground",
                )}
              >
                <Icon className="size-4" aria-hidden />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
