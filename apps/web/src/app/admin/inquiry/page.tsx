import type { Metadata } from "next";
import { AdminPageTitle } from "@/components/admin/admin-page-title";
import { InquiryTable } from "@/components/admin/inquiry-table";

export const metadata: Metadata = { title: "문의 관리" };

// SCR-084 문의 관리 목록
export default function AdminInquiryPage() {
  return (
    <>
      <AdminPageTitle title="문의 관리" />
      <InquiryTable />
    </>
  );
}
