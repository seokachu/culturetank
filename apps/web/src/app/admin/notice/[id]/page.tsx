import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminPageTitle } from "@/components/admin/admin-page-title";
import { NoticeForm } from "@/components/admin/notice-form";
import { getNotice, notices } from "@/lib/sample-data";

export const metadata: Metadata = { title: "공지 수정" };

export function generateStaticParams() {
  return notices.map((n) => ({ id: String(n.id) }));
}

export default async function AdminNoticeEditPage({ params }: PageProps<"/admin/notice/[id]">) {
  const notice = getNotice(Number((await params).id));
  if (!notice) notFound();
  return (
    <>
      <AdminPageTitle title="공지 수정" />
      <NoticeForm notice={notice} />
    </>
  );
}
