"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { inquiryCategoryKeys, inquiryCategoryLabel } from "@/lib/labels";
import { cn } from "@/lib/utils";

export function InquiryFilters({ status, category }: { status: string; category: string }) {
  const router = useRouter();
  const href = (s: string, c: string) => {
    const p = new URLSearchParams();
    if (s !== "ALL") p.set("status", s);
    if (c !== "ALL") p.set("category", c);
    return `/admin/inquiry${p.size ? `?${p}` : ""}`;
  };
  const chip = (active: boolean) => cn("inline-flex h-10 items-center rounded-full border px-4 text-sm", active ? "bg-primary text-primary-foreground" : "hover:bg-accent hover:text-accent-foreground");

  return (
    <div className="mb-4 flex flex-wrap items-center gap-2">
      {(
        [
          ["ALL", "전체"],
          ["RECEIVED", "접수"],
          ["ANSWERED", "답변 완료"],
        ] as const
      ).map(([v, l]) => (
        <Link key={v} href={href(v, category)} scroll={false} aria-current={status === v ? "page" : undefined} className={chip(status === v)}>
          {l}
        </Link>
      ))}
      <label htmlFor="inq-cat" className="sr-only">
        분류
      </label>
      <select id="inq-cat" value={category} onChange={(e) => router.push(href(status, e.target.value), { scroll: false })} className="ml-auto h-10 rounded-full border border-input bg-background px-4 text-sm">
        <option value="ALL">전체 분류</option>
        {inquiryCategoryKeys.map((c) => (
          <option key={c} value={c}>
            {inquiryCategoryLabel[c]}
          </option>
        ))}
      </select>
    </div>
  );
}
