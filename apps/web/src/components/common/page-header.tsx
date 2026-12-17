import Image from "next/image";
import Link from "next/link";
import { siteNav } from "@/lib/nav";
import { cn } from "@/lib/utils";

type Crumb = { label: string; href?: string };

// 대메뉴마다 면 색과 탱크 사진이 다르다 (docs/04 1장)
const look: Record<string, { bg: string; lid: string; image: string }> = {
  공원소개: { bg: "bg-pop-pink", lid: "yellow", image: "/images/info_4.jpg" },
  공원소식: { bg: "bg-pop-blue", lid: "orange", image: "/images/info_3.jpg" },
  알림마당: { bg: "bg-pop-mint", lid: "pink", image: "/images/info_7.jpg" },
  자료실: { bg: "bg-pop-orange", lid: "blue", image: "/images/info_2.jpg" },
};

// 서브 페이지 공통 머리말: 같은 메뉴 안의 이웃 페이지 + 큰 제목 + 설명 + 탱크
export function PageHeader({ title, description, crumbs = [] }: { title: string; description?: string; crumbs?: Crumb[] }) {
  const group = siteNav.find((g) => g.label === crumbs[0]?.label);
  const current = crumbs.at(-1)?.label;
  const style = group ? look[group.label] : undefined;

  return (
    // 떠 있는 헤더 뒤까지 색이 이어지도록 위로 늘린다
    <div className={cn("surface -mt-24 overflow-hidden border-b border-foreground pt-24", style?.bg ?? "bg-pop-yellow")}>
      <div className="relative mx-auto max-w-[1360px] px-[18px] pt-8 pb-10 md:px-6 md:pt-12 md:pb-14">
        {group && (
          <nav aria-label={`${group.label} 메뉴`} className="relative z-10">
            <ul className="flex flex-wrap gap-2">
              {group.items.map((i) => {
                const active = i.label === current;
                return (
                  <li key={i.href}>
                    <Link href={i.href} aria-current={active ? "page" : undefined} className={cn("chip", active && "chip-on")}>
                      {i.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}
        <h1 className="relative z-10 mt-6 text-[clamp(2.6rem,8vw,7rem)] leading-[1.06]">{title}</h1>
        {description && <p className="relative z-10 mt-4 text-[17px] font-semibold md:text-xl lg:max-w-[36em]">{description}</p>}
        {style && (
          <span className="page-can hidden lg:block" style={{ "--lid": `var(--pop-${style.lid})` } as React.CSSProperties} aria-hidden>
            <span className="can-body">
              <Image src={style.image} alt="" fill sizes="260px" className="object-cover" />
            </span>
            <span className="can-lid" />
          </span>
        )}
      </div>
    </div>
  );
}

export function PageBody({ children, narrow = false }: { children: React.ReactNode; narrow?: boolean }) {
  return <div className="mx-auto max-w-[1360px] px-[18px] pt-10 pb-24 md:px-6 md:pt-16 md:pb-32">{narrow ? <div className="mx-auto max-w-[860px]">{children}</div> : children}</div>;
}
