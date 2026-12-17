import type { Metadata } from "next";
import { PageBody, PageHeader } from "@/components/common/page-header";
import { FaqList } from "@/components/faq/faq-list";
import { listFaqs } from "@/server/services/faqs";
import { faqJsonLd, pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/common/json-ld";

export const metadata: Metadata = pageMetadata({
  title: "자주하는 질문",
  description: "주차, 반려동물, 촬영, 대관 등 문화비축기지를 찾기 전에 많이 묻는 질문과 답변입니다.",
  path: "/faq",
});

// SCR-032 (FN-050)
export default async function FaqPage() {
  const faqs = await listFaqs();
  return (
    <>
      <JsonLd data={faqJsonLd(faqs)} />
      <PageHeader title="자주하는 질문" description="궁금한 점을 먼저 찾아보세요." crumbs={[{ label: "알림마당" }, { label: "자주하는 질문" }]} />
      <PageBody narrow>
        <FaqList faqs={faqs} />
      </PageBody>
    </>
  );
}
