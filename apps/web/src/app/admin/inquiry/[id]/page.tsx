import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Download } from "lucide-react";
import { AnswerForm } from "@/components/admin/answer-form";
import { InquiryStatusBadge } from "@/components/mypage/inquiry-status-badge";
import { getInquiry, inquiries } from "@/lib/sample-data";

export const metadata: Metadata = { title: "문의 답변" };

export function generateStaticParams() {
  return inquiries.map((q) => ({ id: String(q.id) }));
}

// SCR-084 문의 상세·답변
export default async function AdminInquiryDetailPage({ params }: PageProps<"/admin/inquiry/[id]">) {
  const q = getInquiry(Number((await params).id));
  if (!q) notFound();

  return (
    <div className="max-w-3xl">
      <Link href="/admin/inquiry" className="mb-4 inline-flex min-h-11 items-center gap-1 text-sm text-muted-foreground hover:text-brand">
        <ChevronLeft className="size-4" /> 문의 관리
      </Link>
      <div className="rounded-2xl border p-6">
        <div className="flex items-center gap-2">
          <InquiryStatusBadge status={q.status} />
          <span className="text-sm text-muted-foreground">{q.category}</span>
        </div>
        <h1 className="mt-2 font-sans text-xl font-bold">{q.title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {q.author} · {q.date.replaceAll("-", ".")}
        </p>
        <p className="mt-4 leading-relaxed whitespace-pre-line">{q.content}</p>
        {q.files && (
          <ul className="mt-4 space-y-1">
            {q.files.map((f) => (
              <li key={f.name}>
                <a href="#" className="inline-flex min-h-11 items-center gap-2 text-sm hover:text-brand">
                  <Download className="size-4" aria-hidden /> {f.name} ({f.size})
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
      {q.answerDate && <p className="mt-6 text-sm text-muted-foreground">{q.answerDate.replaceAll("-", ".")} 답변 등록</p>}
      <div className="mt-6">
        <AnswerForm initial={q.answer} />
      </div>
    </div>
  );
}
