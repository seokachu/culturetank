import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Download } from "lucide-react";
import { AnswerForm } from "@/components/admin/answer-form";
import { InquiryStatusBadge } from "@/components/mypage/inquiry-status-badge";
import { dotDate } from "@/lib/dates";
import { inquiryCategoryLabel } from "@/lib/labels";
import { maskName, maskText } from "@/lib/demo";
import { AppError } from "@/server/errors";
import { pageAdmin } from "@/server/page-auth";
import { adminGetInquiry } from "@/server/services/inquiries";

export const metadata: Metadata = { title: "문의 답변" };

export function generateStaticParams() {
  return [{ id: "0" }];
}

// SCR-084 문의 상세·답변 (API-105, API-104)
export default async function AdminInquiryDetailPage({ params }: PageProps<"/admin/inquiry/[id]">) {
  const admin = await pageAdmin();
  if (!admin) return null;
  const raw = await adminGetInquiry(Number((await params).id)).catch((e) => {
    if (e instanceof AppError) notFound();
    throw e;
  });
  // FN-099 체험 계정에는 문의한 분의 개인정보를 가려서 보여 준다
  const q = admin.demo ? { ...raw, author: maskName(raw.author), title: maskText(raw.title), content: maskText(raw.content), answer: raw.answer && { ...raw.answer, content: maskText(raw.answer.content) } } : raw;

  return (
    <div className="max-w-3xl">
      <Link href="/admin/inquiry" className="mb-4 inline-flex min-h-11 items-center gap-1 text-sm text-muted-foreground hover:text-brand">
        <ChevronLeft className="size-4" /> 문의 관리
      </Link>
      <div className="rounded-2xl border bg-card p-6">
        <div className="flex items-center gap-2">
          <InquiryStatusBadge status={q.status} />
          <span className="text-sm text-muted-foreground">{inquiryCategoryLabel[q.category]}</span>
        </div>
        <h1 className="mt-2 text-3xl">{q.title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {q.author} · {dotDate(q.date)}
        </p>
        <p className="mt-4 leading-relaxed whitespace-pre-line">{q.content}</p>
        {q.files.length > 0 && (
          <ul className="mt-4 space-y-1">
            {q.files.map((f) => (
              <li key={f.id}>
                {admin.demo ? (
                  <span className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground">
                    <Download className="size-4" aria-hidden /> 첨부파일 (체험 모드에서는 내려받을 수 없어요)
                  </span>
                ) : (
                  <a href={`/api/files/${f.id}`} className="inline-flex min-h-11 items-center gap-2 text-sm hover:text-brand">
                    <Download className="size-4" aria-hidden /> {f.fileName}
                  </a>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
      {q.answer && (
        <p className="mt-6 text-sm text-muted-foreground">
          {dotDate(q.answer.date)} 답변 등록{q.answer.updated && " · 수정됨"}
        </p>
      )}
      <div className="mt-6">
        <AnswerForm inquiryId={q.id} initial={q.answer?.content} />
      </div>
    </div>
  );
}
