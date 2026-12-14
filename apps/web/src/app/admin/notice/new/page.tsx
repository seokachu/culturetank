import type { Metadata } from "next";
import { AdminPageTitle } from "@/components/admin/admin-page-title";
import { NoticeForm } from "@/components/admin/notice-form";

export const metadata: Metadata = { title: "공지 등록" };

export default function AdminNoticeNewPage() {
  return (
    <>
      <AdminPageTitle title="공지 등록" />
      <NoticeForm />
    </>
  );
}
