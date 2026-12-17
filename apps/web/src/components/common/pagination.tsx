import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

// 페이지 번호는 주소에 남긴다 (FN-030 완료 조건)
export function Pagination({ page, totalPages, hrefFor }: { page: number; totalPages: number; hrefFor: (p: number) => string }) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  const cls = "inline-flex size-11 items-center justify-center rounded-full border border-transparent font-bold";

  return (
    <nav aria-label="페이지" className="mt-8 flex justify-center gap-1">
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} className={cn(cls, "hover:border-border hover:bg-card")} aria-label="이전 페이지">
          <ChevronLeft className="size-4" />
        </Link>
      ) : (
        <span className={cn(cls, "opacity-40")} aria-hidden>
          <ChevronLeft className="size-4" />
        </span>
      )}
      {pages.map((p) => (
        <Link
          key={p}
          href={hrefFor(p)}
          aria-current={p === page ? "page" : undefined}
          className={cn(cls, p === page ? "border-[#111] bg-primary text-primary-foreground" : "hover:border-border hover:bg-card")}
        >
          {p}
        </Link>
      ))}
      {page < totalPages ? (
        <Link href={hrefFor(page + 1)} className={cn(cls, "hover:border-border hover:bg-card")} aria-label="다음 페이지">
          <ChevronRight className="size-4" />
        </Link>
      ) : (
        <span className={cn(cls, "opacity-40")} aria-hidden>
          <ChevronRight className="size-4" />
        </span>
      )}
    </nav>
  );
}
