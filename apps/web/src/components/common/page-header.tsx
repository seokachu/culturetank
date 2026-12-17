import Link from "next/link";
import { siteNav } from "@/lib/nav";
import { cn } from "@/lib/utils";

type Crumb = { label: string; href?: string };

// 서브 페이지 공통 머리말: 같은 메뉴 안의 이웃 페이지 + 큰 제목 + 설명
export function PageHeader({ title, description, crumbs = [] }: { title: string; description?: string; crumbs?: Crumb[] }) {
  const group = siteNav.find((g) => g.label === crumbs[0]?.label);
  const current = crumbs.at(-1)?.label;

  return (
    // 떠 있는 헤더 뒤까지 크림색이 이어지도록 위로 늘린다
    <div className="-mt-24 border-b bg-bg-subtle pt-24">
      <div className="mx-auto max-w-[1200px] px-4 pt-4 pb-8 md:px-6 md:pt-6 md:pb-12">
      {group && (
        <nav aria-label={`${group.label} 메뉴`}>
          <ul className="flex gap-x-6 overflow-x-auto">
            {group.items.map((i) => {
              const active = i.label === current;
              return (
                <li key={i.href} className="shrink-0">
                  <Link
                    href={i.href}
                    aria-current={active ? "page" : undefined}
                    className={cn("inline-flex min-h-11 items-center", active ? "font-bold text-brand" : "text-muted-foreground hover:text-brand")}
                  >
                    {i.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
      <h1 className="mt-3 text-[28px] leading-[1.3] text-brand md:text-4xl md:leading-[1.3]">{title}</h1>
      {description && <p className="mt-2 text-muted-foreground md:text-lg">{description}</p>}
      </div>
    </div>
  );
}

export function PageBody({ children, narrow = false }: { children: React.ReactNode; narrow?: boolean }) {
  return <div className={`mx-auto max-w-[1200px] px-4 pt-8 pb-20 md:px-6 md:pt-12 md:pb-28`}>{narrow ? <div className="max-w-[800px]">{children}</div> : children}</div>;
}
