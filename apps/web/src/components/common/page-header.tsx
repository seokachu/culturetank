import Link from "next/link";
import { ChevronRight } from "lucide-react";

type Crumb = { label: string; href?: string };

// 서브 페이지 공통 머리말: 경로 + 제목 + 설명
export function PageHeader({ title, description, crumbs = [] }: { title: string; description?: string; crumbs?: Crumb[] }) {
  return (
    <div className="border-b bg-bg-subtle">
      <div className="mx-auto max-w-[1200px] px-4 py-8 md:px-6 md:py-12">
        <nav aria-label="현재 위치" className="mb-3 text-sm text-muted-foreground">
          <ol className="flex flex-wrap items-center gap-1">
            <li>
              <Link href="/" className="hover:text-brand">
                홈
              </Link>
            </li>
            {crumbs.map((c) => (
              <li key={c.label} className="flex items-center gap-1">
                <ChevronRight className="size-3.5" aria-hidden />
                {c.href ? (
                  <Link href={c.href} className="hover:text-brand">
                    {c.label}
                  </Link>
                ) : (
                  <span>{c.label}</span>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <h1 className="text-3xl text-brand md:text-4xl">{title}</h1>
        {description && <p className="mt-2 text-muted-foreground md:text-lg">{description}</p>}
      </div>
    </div>
  );
}

export function PageBody({ children, narrow = false }: { children: React.ReactNode; narrow?: boolean }) {
  return <div className={`mx-auto px-4 py-8 md:px-6 md:py-12 ${narrow ? "max-w-[800px]" : "max-w-[1200px]"}`}>{children}</div>;
}
