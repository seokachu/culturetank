"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { History } from "lucide-react";
import { useIsApp } from "@/hooks/use-is-app";
import { v1PageFor } from "@/lib/nav";

// FN-003 왼쪽 아래 "v1 보기": 대응 페이지가 없으면 v1 메인으로
export function V1Switch() {
  const pathname = usePathname();
  const isApp = useIsApp();
  if (isApp) return null;

  const page = v1PageFor[pathname] ?? "index.html";
  return (
    <Link
      href={`/v1/${page}`}
      data-v1-switch
      className="fixed bottom-4 left-4 z-30 inline-flex h-11 items-center gap-2 rounded-full border bg-background/95 px-4 text-sm shadow-md backdrop-blur hover:border-brand hover:text-brand"
    >
      <History className="size-4" />
      <span>
        v1<span className="max-md:sr-only"> 보기</span>
      </span>
    </Link>
  );
}
