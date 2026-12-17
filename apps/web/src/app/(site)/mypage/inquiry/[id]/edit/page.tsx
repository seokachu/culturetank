import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InquiryForm } from "@/components/inquiry/inquiry-form";
import { AppError } from "@/server/errors";
import { pageUser } from "@/server/page-auth";
import { getMyInquiry } from "@/server/services/inquiries";
import { privateMetadata } from "@/lib/seo";

export const metadata: Metadata = privateMetadata("문의 수정");

export function generateStaticParams() {
  return [{ id: "0" }];
}

// FN-062: "접수" 상태에서만 수정할 수 있다
export default async function EditInquiryPage({ params }: PageProps<"/mypage/inquiry/[id]/edit">) {
  const { id } = await params;
  const user = await pageUser(`/mypage/inquiry/${id}/edit`);
  const q = await getMyInquiry(user, Number(id)).catch((e) => {
    if (e instanceof AppError) notFound();
    throw e;
  });
  if (q.status !== "RECEIVED") notFound();
  return (
    <>
      <h1 className="mb-6 text-4xl md:text-5xl">문의 수정</h1>
      <InquiryForm mode="edit" inquiryId={q.id} defaults={{ category: q.category, title: q.title, content: q.content }} />
    </>
  );
}
