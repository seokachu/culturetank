import type { Metadata } from "next";
import { PageBody, PageHeader } from "@/components/common/page-header";
import { FaqList } from "@/components/faq/faq-list";
import { listFaqs } from "@/server/services/faqs";

export const metadata: Metadata = { title: "자주하는 질문" };

// SCR-032 (FN-050)
export default async function FaqPage() {
  const faqs = await listFaqs();
  return (
    <>
      <PageHeader title="자주하는 질문" description="궁금한 점을 먼저 찾아보세요." crumbs={[{ label: "알림마당" }, { label: "자주하는 질문" }]} />
      <PageBody narrow>
        <FaqList faqs={faqs} />
      </PageBody>
    </>
  );
}
