import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InquiryForm } from "@/components/inquiry/inquiry-form";
import { getInquiry, inquiries, sampleUser } from "@/lib/sample-data";

export const metadata: Metadata = { title: "문의 수정" };

export function generateStaticParams() {
  return inquiries.filter((q) => q.status === "received").map((q) => ({ id: String(q.id) }));
}

// FN-062: "접수" 상태에서만 수정할 수 있다
export default async function EditInquiryPage({ params }: PageProps<"/mypage/inquiry/[id]/edit">) {
  const q = getInquiry(Number((await params).id));
  if (!q || q.author !== sampleUser.name || q.status !== "received") notFound();
  return (
    <>
      <h1 className="mb-6 text-2xl">문의 수정</h1>
      <InquiryForm mode="edit" defaults={{ category: q.category, title: q.title, content: q.content }} />
    </>
  );
}
