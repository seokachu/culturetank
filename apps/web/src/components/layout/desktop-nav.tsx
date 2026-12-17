"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { NavigationMenu as Primitive } from "radix-ui";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";
import { siteNav } from "@/lib/nav";
import { cn } from "@/lib/utils";

// FN-001 데스크톱: 마우스를 올리거나 ↓ 키 → 서브메뉴, 클릭·Enter → 첫 번째 서브메뉴 화면, Esc로 닫힘
export function DesktopNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState("");
  // 누른 뒤에는 마우스가 그대로 있어도 서브메뉴가 다시 열리지 않게 한다
  const clicked = useRef(false);

  return (
    <NavigationMenu
      viewport={false}
      aria-label="주 메뉴"
      className="hidden lg:flex"
      value={open}
      onValueChange={(v) => setOpen(clicked.current ? "" : v)}
    >
      <NavigationMenuList className="gap-1">
        {siteNav.map((group) => {
          const groupActive = group.items.some((i) => pathname.startsWith(i.href));
          return (
            <NavigationMenuItem key={group.label} value={group.label}>
              <Primitive.Trigger asChild>
                <Link
                  href={group.items[0].href}
                  data-slot="navigation-menu-trigger"
                  className={cn(navigationMenuTriggerStyle(), groupActive && "text-brand")}
                  onPointerEnter={() => {
                    clicked.current = false;
                  }}
                  onClick={() => {
                    clicked.current = true;
                    setOpen("");
                  }}
                  onKeyDown={(e) => {
                    if (e.key !== "ArrowDown" || open === group.label) return;
                    e.preventDefault();
                    clicked.current = false;
                    setOpen(group.label);
                  }}
                >
                  {group.label}
                </Link>
              </Primitive.Trigger>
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
