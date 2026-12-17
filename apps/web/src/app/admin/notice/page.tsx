import type { Metadata } from "next";
import Link from "next/link";
import { Pin } from "lucide-react";
import { AdminPageTitle } from "@/components/admin/admin-page-title";
import { Pagination } from "@/components/common/pagination";
import { dotDate } from "@/lib/dates";
import { pageAdmin } from "@/server/page-auth";
import { listNotices } from "@/server/services/notices";

export const metadata: Metadata = { title: "공지 관리" };

// SCR-081 공지 관리 목록
export default async function AdminNoticePage({ searchParams }: PageProps<"/admin/notice">) {
  if (!(await pageAdmin())) return null;
  const page = Math.max(1, Number((await searchParams).page) || 1);
  const { items, total, pageSize } = await listNotices({ page, pageSize: 20 });
  return (
    <>
      <AdminPageTitle title="공지 관리" newHref="/admin/notice/new" newLabel="공지 등록" />
      <div className="overflow-x-auto rounded-2xl border bg-card">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="bg-muted text-muted-foreground">
            <tr>
              <th scope="col" className="w-16 p-3 text-center font-normal">번호</th>
              <th scope="col" className="p-3 font-normal">제목</th>
              <th scope="col" className="w-28 p-3 text-center font-normal">작성일</th>
              <th scope="col" className="w-20 p-3 text-center font-normal">조회</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {items.map((n) => (
              <tr key={n.id} className="hover:bg-muted/50">
                <td className="p-3 text-center text-muted-foreground">{n.id}</td>
                <td className="p-3">
                  <Link href={`/admin/notice/${n.id}`} className="inline-flex items-center gap-1.5 hover:text-brand">
                    {n.isPinned && <Pin className="size-3.5 text-brand" aria-label="고정" />}
                    {n.title}
                  </Link>
                </td>
                <td className="p-3 text-center tabular-nums">{dotDate(n.date)}</td>
                <td className="p-3 text-center tabular-nums">{n.viewCount.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {items.length === 0 && <p className="p-8 text-center text-muted-foreground">등록된 공지사항이 없습니다</p>}
      </div>
      <Pagination page={page} totalPages={Math.ceil(total / pageSize)} hrefFor={(p) => `/admin/notice?page=${p}`} />
    </>
  );
}
