import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Paperclip, Pin, Search, SearchX } from "lucide-react";
import { PageBody, PageHeader } from "@/components/common/page-header";
import { EmptyState } from "@/components/common/empty-state";
import { Pagination } from "@/components/common/pagination";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { dotDate } from "@/lib/dates";
import { listNotices, NOTICE_PAGE_SIZE } from "@/server/services/notices";

export const metadata: Metadata = { title: "공지사항" };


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
  const hrefFor = (p: number) => `/notice?${new URLSearchParams({ ...(keyword && { keyword }), page: String(p) })}`;

  return (
    <>
      <div className="mb-6 flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          {keyword ? `'${keyword}' 검색 결과 ` : "전체 "}
          <strong className="text-foreground">{result.total}</strong>건
        </p>
        <form action="/notice" role="search" className="flex gap-2">
          <label htmlFor="notice-keyword" className="sr-only">
            공지 검색
          </label>
          <Input id="notice-keyword" name="keyword" defaultValue={keyword} placeholder="제목·내용 검색" minLength={2} maxLength={50} className="h-11 w-full sm:w-64" />
          <Button type="submit" size="icon" className="size-11 rounded-full" aria-label="검색">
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
          {/* 데스크톱: 표 */}
          <table className="hidden w-full border-t-2 border-foreground text-left md:table">
            <caption className="sr-only">공지사항 목록</caption>
            <thead className="border-b text-sm text-muted-foreground">
              <tr>
                <th scope="col" className="w-20 py-3 text-center font-normal">번호</th>
                <th scope="col" className="py-3 font-normal">제목</th>
                <th scope="col" className="w-32 py-3 text-center font-normal">작성일</th>
                <th scope="col" className="w-24 py-3 text-center font-normal">조회</th>
              </tr>
            </thead>
            <tbody>
              {list.map((n) => (
                <tr key={n.id} className={`border-b ${n.isPinned ? "bg-brand-subtle/50" : ""}`}>
                  <td className="py-4 text-center text-sm text-muted-foreground">
                    {n.isPinned ? <Pin className="mx-auto size-4 text-brand" aria-label="고정" /> : n.id}
                  </td>
                  <td className="py-4">
                    <Link href={`/notice/${n.id}`} className="inline-flex items-center gap-2 hover:text-brand">
                      {n.title}
                      {n.hasFiles && <Paperclip className="size-4 text-muted-foreground" aria-label="첨부파일 있음" />}
                      {n.isNew && <span className="shrink-0 text-sm font-semibold text-brand">새 글</span>}
                    </Link>
                  </td>
                  <td className="py-4 text-center text-sm text-muted-foreground tabular-nums">{dotDate(n.date)}</td>
                  <td className="py-4 text-center text-sm text-muted-foreground tabular-nums">{n.viewCount.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* 모바일: 카드형 목록 (FN-030 완료 조건) */}
          <ul className="divide-y border-y md:hidden">
            {list.map((n) => (
              <li key={n.id}>
                <Link href={`/notice/${n.id}`} className="block py-4">
                  <p className="flex items-center gap-1.5 font-medium">
                    {n.isPinned && <Pin className="size-4 shrink-0 text-brand" aria-label="고정" />}
                    <span className="line-clamp-2">{n.title}</span>
                    {n.isNew && <span className="shrink-0 text-sm font-semibold text-brand">새 글</span>}
                  </p>
                  <p className="mt-1 flex gap-2 text-sm text-muted-foreground">
                    <span>{dotDate(n.date)}</span>
                    <span>조회 {n.viewCount.toLocaleString()}</span>
                    {n.hasFiles && <Paperclip className="size-3.5 self-center" aria-label="첨부파일 있음" />}
                  </p>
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
        <Suspense fallback={<Skeleton className="h-80 w-full" />}>
          <NoticeList searchParams={searchParams} />
        </Suspense>
      </PageBody>
    </>
  );
}
