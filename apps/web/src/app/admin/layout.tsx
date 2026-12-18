import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { AdminNav } from "@/components/admin/admin-nav";
import { AdminMobileNav } from "@/components/admin/admin-mobile-nav";
import { Suspense } from "react";
import { BoxSkeleton } from "@/components/common/skeletons";
import { Forbidden } from "@/components/common/forbidden";
import { pageAdmin } from "@/server/page-auth";
import { DemoExit } from "@/components/admin/demo-exit";

export const metadata: Metadata = { title: { default: "관리자", template: "%s | 관리자" }, robots: { index: false } };

async function AdminGate({ children }: { children: React.ReactNode }) {
  const admin = await pageAdmin();
  if (!admin) return <Forbidden />;
  return children;
}

async function AdminName() {
  const admin = await pageAdmin();
  return <span className="text-sm text-muted-foreground">{admin?.name ?? ""} ({admin?.demo ? "체험" : "관리자"})</span>;
}

/** FN-099 관리자 체험 중임을 알리는 띠 */
async function DemoBanner() {
  const admin = await pageAdmin();
  if (!admin?.demo) return null;
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-[#111] bg-pop-yellow px-4 py-3 text-[#111]">
      <p className="flex-1 font-bold">관리자 화면 체험 중이에요. 마음껏 눌러 보세요, 저장은 되지 않아요. 문의한 분의 개인정보는 가려서 보여 드려요.</p>
      <DemoExit />
    </div>
  );
}

// SCR-080~084 관리자 레이아웃 (FN-090: 화면과 API 둘 다 role=ADMIN 확인, 회원은 403)
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex min-h-screen [--bw:2px]">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r bg-card p-4 lg:flex">
        <Link href="/admin" className="mb-6 px-3 font-heading text-2xl text-brand">
          문화비축기지 <span className="font-sans text-sm text-muted-foreground">관리자</span>
        </Link>
        <AdminNav />
        <Link href="/" className="mt-auto flex h-11 items-center gap-2 px-3 text-sm text-muted-foreground hover:text-brand">
          <ExternalLink className="size-4" /> 사이트로 이동
        </Link>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-background px-4">
          <AdminMobileNav />
          <span className="text-lg font-bold text-brand lg:hidden">관리자</span>
          <div className="ml-auto flex items-center gap-2">
            <Suspense>
              <AdminName />
            </Suspense>
          </div>
        </header>
        <Suspense>
          <DemoBanner />
        </Suspense>
        <main className="flex-1 p-4 md:p-8">
          <Suspense fallback={<BoxSkeleton />}>
            <AdminGate>{children}</AdminGate>
          </Suspense>
        </main>
      </div>
    </div>
  );
}
