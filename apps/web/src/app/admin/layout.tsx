import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { AdminNav } from "@/components/admin/admin-nav";
import { AdminMobileNav } from "@/components/admin/admin-mobile-nav";
import { ThemeToggle } from "@/components/theme-toggle";

export const metadata: Metadata = { title: { default: "관리자", template: "%s | 관리자" }, robots: { index: false } };

// SCR-080~084 관리자 레이아웃 (FN-090: Auth.js 연결 후 role=ADMIN 확인, 회원은 403)
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r bg-muted p-4 lg:flex">
        <Link href="/admin" className="mb-6 px-3 font-heading text-xl text-brand">
          문화비축기지 <span className="font-sans text-sm text-muted-foreground">관리자</span>
        </Link>
        <AdminNav />
        <Link href="/" className="mt-auto flex h-11 items-center gap-2 px-3 text-sm text-muted-foreground hover:text-brand">
          <ExternalLink className="size-4" /> 사이트로 이동
        </Link>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-background/95 px-4 backdrop-blur">
          <AdminMobileNav />
          <span className="font-heading text-lg text-brand lg:hidden">관리자</span>
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            <span className="text-sm text-muted-foreground">박서영 (관리자)</span>
          </div>
        </header>
        <main className="flex-1 p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
