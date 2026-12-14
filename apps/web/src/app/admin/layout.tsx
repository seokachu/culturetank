import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { AdminNav } from "@/components/admin/admin-nav";
import { AdminMobileNav } from "@/components/admin/admin-mobile-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Forbidden } from "@/components/common/forbidden";
import { pageAdmin } from "@/server/page-auth";

export const metadata: Metadata = { title: { default: "관리자", template: "%s | 관리자" }, robots: { index: false } };

async function AdminGate({ children }: { children: React.ReactNode }) {
  const admin = await pageAdmin();
  if (!admin) return <Forbidden />;
  return children;
}

async function AdminName() {
  const admin = await pageAdmin();
  return <span className="text-sm text-muted-foreground">{admin?.name ?? ""} (관리자)</span>;
}

// SCR-080~084 관리자 레이아웃 (FN-090: 화면과 API 둘 다 role=ADMIN 확인, 회원은 403)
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
            <Suspense>
              <AdminName />
            </Suspense>
          </div>
        </header>
        <main className="flex-1 p-4 md:p-8">
          <Suspense fallback={<Skeleton className="h-64 w-full rounded-2xl" />}>
            <AdminGate>{children}</AdminGate>
          </Suspense>
        </main>
      </div>
    </div>
  );
}
