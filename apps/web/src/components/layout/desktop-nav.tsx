"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { siteNav } from "@/lib/nav";
import { cn } from "@/lib/utils";

// FN-001 데스크톱: 대메뉴에 마우스·포커스 → 서브메뉴, Esc로 닫힘 (Radix NavigationMenu 기본 동작)
export function DesktopNav() {
  const pathname = usePathname();

  return (
    <NavigationMenu viewport={false} aria-label="주 메뉴" className="hidden lg:flex">
      <NavigationMenuList className="gap-1">
        {siteNav.map((group) => {
          const groupActive = group.items.some((i) => pathname.startsWith(i.href));
          return (
            <NavigationMenuItem key={group.label}>
              <NavigationMenuTrigger className={cn("h-10 bg-transparent text-[15px]", groupActive && "text-brand")}>
                {group.label}
              </NavigationMenuTrigger>
              <NavigationMenuContent>
                <ul className="grid w-44 gap-0.5 p-1">
                  {group.items.map((item) => {
                    const active = pathname.startsWith(item.href);
                    return (
                      <li key={item.href}>
                        <NavigationMenuLink asChild active={active}>
                          <Link
                            href={item.href}
                            aria-current={active ? "page" : undefined}
                            className={cn("block rounded-sm px-3 py-2.5", active && "text-brand")}
                          >
                            {item.label}
                          </Link>
                        </NavigationMenuLink>
                      </li>
                    );
                  })}
                </ul>
              </NavigationMenuContent>
            </NavigationMenuItem>
          );
        })}
      </NavigationMenuList>
    </NavigationMenu>
  );
}
