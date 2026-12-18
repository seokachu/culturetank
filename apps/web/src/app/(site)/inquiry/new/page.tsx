import type { Metadata } from "next";
import { Suspense } from "react";
import { PageBody, PageHeader } from "@/components/common/page-header";
import { InquiryForm } from "@/components/inquiry/inquiry-form";
import { BoxSkeleton } from "@/components/common/skeletons";
import { pageUser } from "@/server/page-auth";
import { privateMetadata } from "@/lib/seo";

export const metadata: Metadata = privateMetadata("문의하기");

async function Gate() {
  await pageUser("/inquiry/new");
  return <InquiryForm />;
}

// SCR-033 (FN-060). 비회원은 /login?next=/inquiry/new 로 간다.
export default function InquiryNewPage() {
  return (
    <>
      <PageHeader title="문의하기" description="답변이 등록되면 앱 알림과 마이페이지에서 확인할 수 있어요." crumbs={[{ label: "알림마당" }, { label: "문의하기" }]} />
      <PageBody narrow>
        <Suspense fallback={<BoxSkeleton lines={6} />}>
          <Gate />
        </Suspense>
      </PageBody>
    </>
  );
}
