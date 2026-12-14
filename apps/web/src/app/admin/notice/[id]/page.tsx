import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminPageTitle } from "@/components/admin/admin-page-title";
import { NoticeForm } from "@/components/admin/notice-form";
import { AppError } from "@/server/errors";
import { pageAdmin } from "@/server/page-auth";
import { adminGetNotice } from "@/server/services/admin";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "공지 수정" };

export function generateStaticParams() {
  return [{ id: "0" }];
}

export default async function AdminNoticeEditPage({ params }: PageProps<"/admin/notice/[id]">) {
  if (!(await pageAdmin())) return null;
  const n = await adminGetNotice(Number((await params).id)).catch((e) => {
    if (e instanceof AppError) notFound();
    throw e;
  });
  const pinnedOthers = await db.notice.count({ where: { isPinned: true, deletedAt: null, NOT: { id: n.id } } });
  return (
    <>
      <AdminPageTitle title="공지 수정" />
      <NoticeForm notice={{ id: n.id, title: n.title, content: n.content, isPinned: n.isPinned, files: n.attachments }} pinnedOthers={pinnedOthers} />
    </>
  );
}
