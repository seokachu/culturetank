import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Download, Pencil } from "lucide-react";
import { InquiryStatusBadge } from "@/components/mypage/inquiry-status-badge";
import { DeleteButton } from "@/components/common/delete-button";
import { dotDate } from "@/lib/dates";
import { Badge } from "@/components/ui/badge";
import { inquiryCategoryColor, inquiryCategoryLabel } from "@/lib/labels";
import { cn } from "@/lib/utils";
import { AppError } from "@/server/errors";
import { pageUser } from "@/server/page-auth";
import { getMyInquiry } from "@/server/services/inquiries";
import { privateMetadata } from "@/lib/seo";

export const metadata: Metadata = privateMetadata("내 문의");

export function generateStaticParams() {
  return [{ id: "0" }];
}

// SCR-072 내 문의 상세 (FN-062). 남의 문의는 존재 여부도 알리지 않고 404.
export default async function MyInquiryDetailPage({ params }: PageProps<"/mypage/inquiry/[id]">) {
  const { id } = await params;
  const user = await pageUser(`/mypage/inquiry/${id}`);
  const q = await getMyInquiry(user, Number(id)).catch((e) => {
    if (e instanceof AppError) notFound();
    throw e;
  });

  return (
    <article>
      <Link href="/mypage/inquiry" className="chip mb-5 gap-1">
        <ChevronLeft className="size-4" /> 내 문의
      </Link>
      <div className="flex items-center gap-2">
        <InquiryStatusBadge status={q.status} />
        <Badge className={cn("border-[#111] text-[#111]", inquiryCategoryColor[q.category])}>{inquiryCategoryLabel[q.category]}</Badge>
      </div>
      <h1 className="mt-3 text-3xl leading-tight md:text-4xl">{q.title}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{dotDate(q.date)} 작성</p>
      <p className="mt-6 leading-relaxed whitespace-pre-line">{q.content}</p>

      {q.files.length > 0 && (
        <ul className="mt-6 space-y-1 box p-4">
          {q.files.map((f) => (
            <li key={f.id}>
              <a href={`/api/files/${f.id}`} className="flex min-h-11 items-center gap-2 hover:text-brand">
                <Download className="size-4" aria-hidden /> {f.fileName}
              </a>
            </li>
          ))}
        </ul>
      )}

      {q.answer ? (
        <section aria-labelledby="answer" className="mt-8 surface rounded-2xl border border-foreground bg-pop-mint p-6 md:p-8">
          <h2 id="answer" className="text-3xl">
            답변
          </h2>
          <p className="mt-3 leading-relaxed whitespace-pre-line">{q.answer.content}</p>
          <p className="mt-3 text-sm text-muted-foreground">
            {dotDate(q.answer.date)} 답변{q.answer.updated && " (수정됨)"}
          </p>
        </section>
      ) : (
        <>
          <p className="mt-8 rounded-2xl border border-dashed bg-card p-6 text-center font-semibold">담당자가 확인하고 있어요. 답변이 등록되면 알려 드릴게요.</p>
          <div className="mt-6 flex justify-end gap-2">
            <Link href={`/mypage/inquiry/${q.id}/edit`} className="chip gap-1">
              <Pencil className="size-4" /> 수정
            </Link>
            <DeleteButton endpoint={`/api/inquiries/${q.id}`} redirectTo="/mypage/inquiry" label="문의" />
          </div>
        </>
      )}
    </article>
  );
}
