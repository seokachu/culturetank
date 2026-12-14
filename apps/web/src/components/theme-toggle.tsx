"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// FN-104 다크 모드: 라이트 / 다크 / 시스템
export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  // FN-104: 현재 상태를 읽어 준다 (서버 렌더링 때는 theme이 없어 "시스템")
  const label = theme === "light" ? "라이트" : theme === "dark" ? "다크" : "시스템";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-lg" aria-label={`화면 모드: ${label}`} suppressHydrationWarning>
          <Sun className="size-5 dark:hidden" />
          <Moon className="hidden size-5 dark:block" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuRadioGroup value={theme} onValueChange={setTheme}>
          <DropdownMenuRadioItem value="light">
            <Sun /> 라이트
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="dark">
            <Moon /> 다크
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="system">
            <Monitor /> 시스템 설정
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
