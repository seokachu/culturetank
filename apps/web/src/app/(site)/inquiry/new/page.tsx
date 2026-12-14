import type { Metadata } from "next";
import { PageBody, PageHeader } from "@/components/common/page-header";
import { InquiryForm } from "@/components/inquiry/inquiry-form";

export const metadata: Metadata = { title: "문의하기" };

// SCR-033 (FN-060). 로그인 연결 후 비회원은 /login?next=/inquiry/new 로 보낸다.
export default function InquiryNewPage() {
  return (
    <>
      <PageHeader title="문의하기" description="답변이 등록되면 앱 알림과 마이페이지에서 확인할 수 있어요." crumbs={[{ label: "알림마당" }, { label: "문의하기" }]} />
      <PageBody narrow>
        <InquiryForm />
      </PageBody>
    </>
  );
}
