import type { Metadata } from "next";
import { AdminPageTitle } from "@/components/admin/admin-page-title";
import { NoticeForm } from "@/components/admin/notice-form";
import { pageAdmin } from "@/server/page-auth";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "공지 등록" };

export default async function AdminNoticeNewPage() {
  if (!(await pageAdmin())) return null;
  const pinnedOthers = await db.notice.count({ where: { isPinned: true, deletedAt: null } });
  return (
    <>
      <AdminPageTitle title="공지 등록" />
      <NoticeForm pinnedOthers={pinnedOthers} />
    </>
  );
}
