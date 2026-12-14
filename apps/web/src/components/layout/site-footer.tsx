import Link from "next/link";
import { History } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t bg-muted pb-24 md:pb-0">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-4 px-4 py-8 text-sm text-muted-foreground md:flex-row md:items-end md:justify-between md:px-6">
        <div className="space-y-1">
          <p className="font-heading text-lg text-foreground">문화비축기지</p>
          <p>서울특별시 마포구 증산로 87 · 02-376-8410</p>
          <p>포트폴리오용 리디자인 사이트입니다. 실제 공원 운영과 관계없습니다.</p>
        </div>
        <Link
          href="/v1/index.html"
          className="inline-flex min-h-11 items-center gap-2 self-start rounded-full border px-4 hover:border-brand hover:text-brand"
        >
          <History className="size-4" /> v1 (2021) 보기
        </Link>
      </div>
    </footer>
  );
}
