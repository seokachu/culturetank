import type { Metadata } from "next";
import { AdminPageTitle } from "@/components/admin/admin-page-title";
import { FaqManager } from "@/components/admin/faq-manager";
import { pageAdmin } from "@/server/page-auth";
import { listFaqs } from "@/server/services/faqs";

export const metadata: Metadata = { title: "FAQ 관리" };

// SCR-083
export default async function AdminFaqPage() {
  if (!(await pageAdmin())) return null;
  return (
    <>
      <AdminPageTitle title="FAQ 관리" />
      <FaqManager initial={await listFaqs()} />
    </>
  );
}
