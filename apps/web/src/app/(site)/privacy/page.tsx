import type { Metadata } from "next";
import { AppBackLink } from "@/components/common/app-back-link";
import { PageBody, PageHeader } from "@/components/common/page-header";
import { LEGAL_EFFECTIVE, PrivacyContent } from "@/components/legal/legal-content";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "개인정보 처리방침",
  description: "문화비축기지 비공식 리디자인 사이트가 수집하는 개인정보와 이용 목적, 보관 기간을 안내합니다.",
  path: "/privacy",
});

// SCR-090 (App Store 심사 필수)
export default function PrivacyPage() {
  return (
    <>
      <PageHeader title="개인정보 처리방침" description={LEGAL_EFFECTIVE} />
      <PageBody narrow>
        <div className="box space-y-10 p-6 md:p-10">
          <PrivacyContent />
        </div>
        <AppBackLink />
      </PageBody>
    </>
  );
}
