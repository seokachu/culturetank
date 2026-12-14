import type { Metadata } from "next";
import Link from "next/link";
import { Pin } from "lucide-react";
import { AdminPageTitle } from "@/components/admin/admin-page-title";
import { listNotices } from "@/lib/sample-data";

export const metadata: Metadata = { title: "공지 관리" };

// SCR-081 공지 관리 목록
export default function AdminNoticePage() {
  const list = listNotices();
  return (
    <>
      <AdminPageTitle title="공지 관리" newHref="/admin/notice/new" newLabel="공지 등록" />
      <div className="overflow-x-auto rounded-2xl border">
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
            {list.map((n) => (
              <tr key={n.id} className="hover:bg-muted/50">
                <td className="p-3 text-center text-muted-foreground">{n.id}</td>
                <td className="p-3">
                  <Link href={`/admin/notice/${n.id}`} className="inline-flex items-center gap-1.5 hover:text-brand">
                    {n.pinned && <Pin className="size-3.5 text-brand" aria-label="고정" />}
                    {n.title}
                  </Link>
                </td>
                <td className="p-3 text-center tabular-nums">{n.date.replaceAll("-", ".")}</td>
                <td className="p-3 text-center tabular-nums">{n.views.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
