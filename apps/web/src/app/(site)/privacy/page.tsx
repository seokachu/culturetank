import type { Metadata } from "next";
import { PageBody, PageHeader } from "@/components/common/page-header";
import { LEGAL_EFFECTIVE, PrivacyContent } from "@/components/legal/legal-content";

export const metadata: Metadata = { title: "개인정보 처리방침" };

// SCR-090 (App Store 심사 필수)
export default function PrivacyPage() {
  return (
    <>
      <PageHeader title="개인정보 처리방침" description={LEGAL_EFFECTIVE} />
      <PageBody narrow>
        <div className="box space-y-10 p-6 md:p-10">
          <PrivacyContent />
        </div>
      </PageBody>
    </>
  );
}
