import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { BoxSkeleton } from "@/components/common/skeletons";
import { Search, SearchX } from "lucide-react";
import { PageBody } from "@/components/common/page-header";
import { EmptyState } from "@/components/common/empty-state";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { searchAll } from "@/server/services/search";
import { dotDate } from "@/lib/dates";
import { privateMetadata } from "@/lib/seo";

export const metadata: Metadata = privateMetadata("검색");

function Highlight({ text, q }: { text: string; q: string }) {
  const parts = text.split(q);
  return (
    <>
      {parts.map((p, i) => (
        <span key={i}>
          {p}
          {i < parts.length - 1 && <mark className="rounded bg-pop-yellow px-0.5 text-[#111]">{q}</mark>}
        </span>
      ))}
    </>
  );
}

function Group({ title, count, more, children }: { title: string; count: number; more: string; children: React.ReactNode }) {
  if (count === 0) return null;
  return (
    <section className="mt-10">
      <div className="mb-3 flex items-end justify-between">
        <h2 className="text-3xl">
          {title} <span className="font-sans text-base text-brand">{count}</span>
        </h2>
        <Link href={more} className="flex min-h-11 items-center font-bold underline-offset-4 hover:underline">
          더 보기
        </Link>
      </div>
      <ul className="divide-y border-y">{children}</ul>
    </section>
  );
}

async function Results({ searchParams }: { searchParams: PageProps<"/search">["searchParams"] }) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";

  return (
    <>
      <form action="/search" role="search" className="flex gap-2">
        <label htmlFor="q" className="sr-only">
          검색어
        </label>
        <Input id="q" name="q" defaultValue={q} placeholder="공지, 행사, 자주하는 질문 검색" minLength={2} maxLength={50} className="h-16 rounded-full px-7 text-xl!" autoFocus={!q} />
        <Button type="submit" size="icon" className="size-16 shrink-0 rounded-full" aria-label="검색">
          <Search className="size-6" />
        </Button>
      </form>

      {!q ? (
        <p className="mt-8 text-center text-muted-foreground">검색어를 2자 이상 입력해 주세요.</p>
      ) : q.length < 2 ? (
        <p role="alert" className="mt-8 text-center text-destructive">
          2자 이상 입력해 주세요
        </p>
      ) : (
        <SearchResults q={q} />
      )}
    </>
  );
}

async function SearchResults({ q }: { q: string }) {
  const r = await searchAll(q.slice(0, 50));
  const total = r.notices.total + r.events.total + r.faqs.total;
  if (total === 0)
    return (
      <div className="mt-10">
        <EmptyState icon={SearchX} title={`'${q}'에 대한 결과가 없습니다`}>
          <Link href="/faq" className="text-brand underline underline-offset-4">
            자주하는 질문 보기
          </Link>
        </EmptyState>
      </div>
    );

  const row = "block px-2 py-4 transition-[background,padding] hover:bg-accent hover:pl-6 hover:text-accent-foreground [&_p]:text-inherit";
  return (
    <>
      <p className="mt-8 text-muted-foreground">
        &lsquo;<strong className="text-foreground">{q}</strong>&rsquo; 검색 결과 {total}건
      </p>
      <Group title="행사" count={r.events.total} more="/event?status=all">
        {r.events.items.map((e) => (
          <li key={e.id}>
            <Link href={`/event/${e.id}`} className={row}>
              <p className="text-lg font-bold">
                <Highlight text={e.title} q={q} />
              </p>
              <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">
                <Highlight text={e.summary} q={q} />
              </p>
            </Link>
          </li>
        ))}
      </Group>
      <Group title="공지사항" count={r.notices.total} more={`/notice?keyword=${encodeURIComponent(q)}`}>
        {r.notices.items.map((n) => (
          <li key={n.id}>
            <Link href={`/notice/${n.id}`} className={row}>
              <p className="text-lg font-bold">
                <Highlight text={n.title} q={q} />
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{dotDate(n.date)}</p>
            </Link>
          </li>
        ))}
      </Group>
      <Group title="자주하는 질문" count={r.faqs.total} more="/faq">
        {r.faqs.items.map((f) => (
          <li key={f.id}>
            <Link href={`/faq#faq-${f.id}`} className={row}>
              <p className="text-lg font-bold">
                <Highlight text={f.question} q={q} />
              </p>
              <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">
                <Highlight text={f.answer} q={q} />
              </p>
            </Link>
          </li>
        ))}
      </Group>
    </>
  );
}

// SCR-050 통합 검색 (FN-002)
export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <PageBody narrow>
      <h1 className="mb-6 text-[clamp(2.6rem,8vw,6rem)] leading-[1.06]">뭐 찾아요?</h1>
      <Suspense
        fallback={
          <div className="space-y-8" aria-hidden>
            <Skeleton className="h-14" />
            <BoxSkeleton lines={3} />
          </div>
        }
      >
        <Results searchParams={searchParams} />
      </Suspense>
    </PageBody>
  );
}
