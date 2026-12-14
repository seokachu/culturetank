import type { Metadata } from "next";
import { AdminPageTitle } from "@/components/admin/admin-page-title";
import { FaqManager } from "@/components/admin/faq-manager";

export const metadata: Metadata = { title: "FAQ 관리" };

// SCR-083
export default function AdminFaqPage() {
  return (
    <>
      <AdminPageTitle title="FAQ 관리" />
      <FaqManager />
    </>
  );
}
