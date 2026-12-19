import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageTitle } from "@/components/admin/admin-page-title";
import { InquiryFilters } from "@/components/admin/inquiry-filters";
import { InquiryStatusBadge } from "@/components/mypage/inquiry-status-badge";
import { Pagination } from "@/components/common/pagination";
import { dotDate } from "@/lib/dates";
import { inquiryCategoryKeys, inquiryCategoryLabel, type InquiryCategoryKey, type InquiryStatusKey } from "@/lib/labels";
import { pageAdmin } from "@/server/page-auth";
import { demoListInquiries } from "@/lib/demo";
import { adminListInquiries } from "@/server/services/inquiries";

export const metadata: Metadata = { title: "문의 관리" };

// SCR-084 문의 관리 목록 (FN-094: 상태·분류 필터, 오래된 미답변 순)
export default async function AdminInquiryPage({ searchParams }: PageProps<"/admin/inquiry">) {
  const admin = await pageAdmin();
  if (!admin) return null;
  const sp = await searchParams;
  const status = sp.status === "RECEIVED" || sp.status === "ANSWERED" ? (sp.status as InquiryStatusKey) : undefined;
  const category = inquiryCategoryKeys.includes(sp.category as InquiryCategoryKey) ? (sp.category as InquiryCategoryKey) : undefined;
  const page = Math.max(1, Number(sp.page) || 1);
  // FN-099 체험 계정에는 실제 문의 대신 예시 문의를 보여 준다
  const { items, total, pageSize } = admin.demo ? demoListInquiries({ status, category }) : await adminListInquiries({ status, category, page });
  const qs = (p: number) => `/admin/inquiry?${new URLSearchParams({ ...(status && { status }), ...(category && { category }), page: String(p) })}`;

  return (
    <>
      <AdminPageTitle title="문의 관리" />
      <InquiryFilters status={status ?? "ALL"} category={category ?? "ALL"} />
      <div className="overflow-x-auto rounded-2xl border bg-card">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead className="bg-muted text-muted-foreground">
            <tr>
              <th scope="col" className="w-24 p-3 font-normal">상태</th>
              <th scope="col" className="w-24 p-3 font-normal">분류</th>
              <th scope="col" className="p-3 font-normal">제목</th>
              <th scope="col" className="w-28 p-3 font-normal">작성자</th>
              <th scope="col" className="w-28 p-3 font-normal">작성일</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {items.map((q) => (
              <tr key={q.id} className="hover:bg-muted/50">
                <td className="p-3">
                  <InquiryStatusBadge status={q.status} />
                </td>
                <td className="p-3 text-muted-foreground">{inquiryCategoryLabel[q.category]}</td>
                <td className="p-3">
                  <Link href={`/admin/inquiry/${q.id}`} className="hover:text-brand">
                    {q.title}
                  </Link>
                </td>
                <td className="truncate p-3">{q.author}</td>
                <td className="p-3 tabular-nums">{dotDate(q.date)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {items.length === 0 && <p className="p-8 text-center text-muted-foreground">해당하는 문의가 없습니다</p>}
      </div>
      <Pagination page={page} totalPages={Math.ceil(total / pageSize)} hrefFor={qs} />
    </>
  );
}
