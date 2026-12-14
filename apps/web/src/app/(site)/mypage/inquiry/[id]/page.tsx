import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Download, Pencil } from "lucide-react";
import { InquiryStatusBadge } from "@/components/mypage/inquiry-status-badge";
import { DeleteInquiryButton } from "@/components/mypage/delete-inquiry-button";
import { getInquiry, inquiries, sampleUser } from "@/lib/sample-data";

export const metadata: Metadata = { title: "내 문의" };

export function generateStaticParams() {
  return inquiries.map((q) => ({ id: String(q.id) }));
}

// SCR-072 내 문의 상세 (FN-062). 남의 문의는 존재 여부도 알리지 않고 404.
export default async function MyInquiryDetailPage({ params }: PageProps<"/mypage/inquiry/[id]">) {
  const q = getInquiry(Number((await params).id));
  if (!q || q.author !== sampleUser.name) notFound();

  return (
    <article>
      <Link href="/mypage/inquiry" className="mb-4 inline-flex min-h-11 items-center gap-1 text-sm text-muted-foreground hover:text-brand">
        <ChevronLeft className="size-4" /> 내 문의
      </Link>
      <div className="flex items-center gap-2">
        <InquiryStatusBadge status={q.status} />
        <span className="text-sm text-muted-foreground">{q.category}</span>
      </div>
      <h1 className="mt-2 font-sans text-2xl font-bold">{q.title}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{q.date.replaceAll("-", ".")} 작성</p>
      <p className="mt-6 leading-relaxed whitespace-pre-line">{q.content}</p>

      {q.files && (
        <ul className="mt-6 space-y-1 rounded-2xl bg-muted p-4">
          {q.files.map((f) => (
            <li key={f.name}>
              <a href="#" className="flex min-h-11 items-center gap-2 hover:text-brand">
                <Download className="size-4" aria-hidden /> {f.name} <span className="text-sm text-muted-foreground">{f.size}</span>
              </a>
            </li>
          ))}
        </ul>
      )}

      {q.status === "answered" ? (
        <section aria-labelledby="answer" className="mt-8 rounded-[24px_0_24px_24px] bg-brand-subtle p-6">
          <h2 id="answer" className="text-xl text-brand">
            답변
          </h2>
          <p className="mt-3 leading-relaxed">{q.answer}</p>
          <p className="mt-3 text-sm text-muted-foreground">{q.answerDate?.replaceAll("-", ".")} 답변</p>
        </section>
      ) : (
        <>
          <p className="mt-8 rounded-2xl border border-dashed p-6 text-center text-muted-foreground">담당자가 확인하고 있어요. 답변이 등록되면 알려 드릴게요.</p>
          <div className="mt-6 flex justify-end gap-2">
            <Link href={`/mypage/inquiry/${q.id}/edit`} className="inline-flex h-11 items-center gap-1 rounded-full border px-5 hover:border-brand hover:text-brand">
              <Pencil className="size-4" /> 수정
            </Link>
            <DeleteInquiryButton />
          </div>
        </>
      )}
    </article>
  );
}
