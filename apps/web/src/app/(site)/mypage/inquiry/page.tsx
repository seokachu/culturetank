import type { Metadata } from "next";
import Link from "next/link";
import { MessageSquareText, Plus } from "lucide-react";
import { EmptyState } from "@/components/common/empty-state";
import { Pagination } from "@/components/common/pagination";
import { InquiryStatusBadge } from "@/components/mypage/inquiry-status-badge";
import { dotDate } from "@/lib/dates";
import { inquiryCategoryLabel } from "@/lib/labels";
import { pageUser } from "@/server/page-auth";
import { listMyInquiries } from "@/server/services/inquiries";

export const metadata: Metadata = { title: "내 문의" };

// SCR-071 내 문의 목록 (FN-061)
export default async function MyInquiryPage({ searchParams }: PageProps<"/mypage/inquiry">) {
  const user = await pageUser("/mypage/inquiry");
  const page = Math.max(1, Number((await searchParams).page) || 1);
  const { items, total, pageSize } = await listMyInquiries(user, page);

  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl">내 문의</h1>
        <Link href="/inquiry/new" className="inline-flex h-11 items-center gap-1 rounded-full bg-primary px-5 text-primary-foreground">
          <Plus className="size-4" /> 문의하기
        </Link>
      </div>
      {total === 0 ? (
        <EmptyState icon={MessageSquareText} title="아직 남긴 문의가 없어요" />
      ) : (
        <>
          <ul className="divide-y border-y">
            {items.map((q) => (
              <li key={q.id}>
                <Link href={`/mypage/inquiry/${q.id}`} className="flex items-center gap-3 py-4 hover:text-brand">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-muted-foreground">{inquiryCategoryLabel[q.category]}</p>
                    <p className="truncate font-medium">{q.title}</p>
                    <p className="mt-0.5 text-sm text-muted-foreground">{dotDate(q.date)}</p>
                  </div>
                  <InquiryStatusBadge status={q.status} />
                </Link>
              </li>
            ))}
          </ul>
          <Pagination page={page} totalPages={Math.ceil(total / pageSize)} hrefFor={(p) => `/mypage/inquiry?page=${p}`} />
        </>
      )}
    </>
  );
}
