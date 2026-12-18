import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Paperclip, Search, SearchX } from "lucide-react";
import { PageBody, PageHeader } from "@/components/common/page-header";
import { EmptyState } from "@/components/common/empty-state";
import { Pagination } from "@/components/common/pagination";
import { PinBadge } from "@/components/common/pin-badge";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { NoticeListSkeleton } from "@/components/common/skeletons";
import { dotDate } from "@/lib/dates";
import { listNotices, NOTICE_PAGE_SIZE } from "@/server/services/notices";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "공지사항",
  description: "문화비축기지의 운영 안내와 모집, 시설 이용 소식을 알려 드립니다.",
  path: "/notice",
});


async function NoticeList({ searchParams }: { searchParams: PageProps<"/notice">["searchParams"] }) {
  const sp = await searchParams;
  const rawKeyword = typeof sp.keyword === "string" ? sp.keyword.trim() : "";
  const keyword = rawKeyword.length >= 2 ? rawKeyword.slice(0, 50) : "";
  const requested = Math.max(1, Number(sp.page) || 1);
  let result = await listNotices({ keyword: keyword || undefined, page: requested });
  const totalPages = Math.max(1, Math.ceil(result.total / NOTICE_PAGE_SIZE));
  // FN-030: 없는 페이지 번호면 마지막 페이지
  if (requested > totalPages) result = await listNotices({ keyword: keyword || undefined, page: totalPages });
  const page = result.page;
  const list = result.items;
  const hrefFor = (p: number) => `/notice?${new URLSearchParams({ ...(keyword && { keyword }), page: String(p) })}#list`;

  return (
    <>
      <div id="list" className="mb-6 flex scroll-mt-28 flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-lg font-bold">
          {keyword ? `'${keyword}' 검색 결과 ` : "전체 "}
          <strong>{result.total}</strong>건
        </p>
        <form action="/notice" role="search" className="flex gap-2">
          <label htmlFor="notice-keyword" className="sr-only">
            공지 검색
          </label>
          <Input id="notice-keyword" name="keyword" defaultValue={keyword} placeholder="제목·내용 검색" minLength={2} maxLength={50} className="h-12 w-full rounded-full px-5 text-base! sm:w-72" />
          <Button type="submit" size="icon" className="size-12 rounded-full" aria-label="검색">
            <Search className="size-5" />
          </Button>
        </form>
      </div>

      {list.length === 0 ? (
        <EmptyState icon={SearchX} title={keyword ? "검색 결과가 없습니다" : "등록된 공지사항이 없습니다"}>
          {keyword && (
            <Link href="/notice" className="text-brand underline underline-offset-4">
              검색어 지우기
            </Link>
          )}
        </EmptyState>
      ) : (
        <>
          <ul className="border-t">
            {list.map((n) => (
              <li key={n.id}>
                <Link
                  href={`/notice/${n.id}`}
                  className="grid gap-x-6 gap-y-1 border-b px-2 py-5 transition-[background,padding] hover:bg-accent hover:pl-6 hover:text-accent-foreground md:grid-cols-[1fr_auto_6rem] md:items-center"
                >
                  <span className="flex min-w-0 flex-wrap items-center gap-2 text-lg font-bold md:text-xl">
                    {n.isPinned && <PinBadge />}
                    {n.isNew && <Badge className="border-[#111] bg-pop-pink text-[#111]">새 글</Badge>}
                    <span className="min-w-0">{n.title}</span>
                    {n.hasFiles && <Paperclip className="size-4 shrink-0" aria-label="첨부파일 있음" />}
                  </span>
                  <time dateTime={n.date} className="font-semibold tabular-nums max-md:text-sm">
                    {dotDate(n.date)}
                  </time>
                  <span className="text-sm tabular-nums md:text-right">조회 {n.viewCount.toLocaleString()}</span>
                </Link>
              </li>
            ))}
          </ul>
          <Pagination page={page} totalPages={totalPages} hrefFor={hrefFor} />
        </>
      )}
    </>
  );
}

// SCR-030 공지사항 목록 (FN-030)
export default function NoticePage({ searchParams }: PageProps<"/notice">) {
  return (
    <>
      <PageHeader title="공지사항" crumbs={[{ label: "알림마당" }, { label: "공지사항" }]} />
      <PageBody>
        <Suspense fallback={<NoticeListSkeleton />}>
          <NoticeList searchParams={searchParams} />
        </Suspense>
      </PageBody>
    </>
  );
}
