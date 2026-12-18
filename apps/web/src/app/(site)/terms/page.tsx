import type { Metadata } from "next";
import { AppBackLink } from "@/components/common/app-back-link";
import { PageBody, PageHeader } from "@/components/common/page-header";
import { LEGAL_EFFECTIVE, TermsContent } from "@/components/legal/legal-content";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "이용약관",
  description: "문화비축기지 비공식 리디자인 사이트의 이용약관입니다.",
  path: "/terms",
});

// SCR-091
export default function TermsPage() {
  return (
    <>
      <PageHeader title="이용약관" description={LEGAL_EFFECTIVE} />
      <PageBody narrow>
        <div className="box space-y-8 p-6 md:p-10">
          <TermsContent />
        </div>
        <AppBackLink />
      </PageBody>
    </>
  );
}
