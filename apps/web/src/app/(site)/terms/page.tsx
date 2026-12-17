import type { Metadata } from "next";
import { PageBody, PageHeader } from "@/components/common/page-header";
import { LEGAL_EFFECTIVE, TermsContent } from "@/components/legal/legal-content";

export const metadata: Metadata = { title: "이용약관" };

// SCR-091
export default function TermsPage() {
  return (
    <>
      <PageHeader title="이용약관" description={LEGAL_EFFECTIVE} />
      <PageBody narrow>
        <div className="box space-y-8 p-6 md:p-10">
          <TermsContent />
        </div>
      </PageBody>
    </>
  );
}
