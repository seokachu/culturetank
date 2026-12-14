import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronDown, ChevronUp, Download, List } from "lucide-react";
import { getNotice, listNotices, notices } from "@/lib/sample-data";

export function generateStaticParams() {
  return notices.map((n) => ({ id: String(n.id) }));
}

export async function generateMetadata({ params }: PageProps<"/notice/[id]">): Promise<Metadata> {
  const n = getNotice(Number((await params).id));
  return n ? { title: n.title, description: n.content[0] } : {};
}

// SCR-031 공지 상세 (FN-031)
export default async function NoticeDetailPage({ params }: PageProps<"/notice/[id]">) {
  const notice = getNotice(Number((await params).id));
  if (!notice) notFound();

  const ordered = listNotices();
  const i = ordered.findIndex((n) => n.id === notice.id);
  const prev = ordered[i - 1];
  const next = ordered[i + 1];

  return (
    <article className="mx-auto max-w-[800px] px-4 py-8 md:px-6 md:py-12">
      <p className="font-heading text-brand">공지사항</p>
      <h1 className="mt-2 font-sans text-2xl font-bold leading-snug md:text-3xl">{notice.title}</h1>
      <p className="mt-3 flex gap-3 border-b pb-5 text-sm text-muted-foreground">
        <time dateTime={notice.date}>{notice.date.replaceAll("-", ".")}</time>
        <span>조회 {notice.views.toLocaleString()}</span>
      </p>

      <div className="space-y-4 py-8 text-[17px] leading-relaxed">
        {notice.content.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>

      {notice.files && (
        <section aria-label="첨부파일" className="rounded-2xl bg-muted p-4">
          <ul className="space-y-1">
            {notice.files.map((f) => (
              <li key={f.name}>
                <a href="#" className="flex min-h-11 items-center gap-2 hover:text-brand">
                  <Download className="size-4" aria-hidden />
                  {f.name}
                  <span className="text-sm text-muted-foreground">{f.size}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <nav aria-label="이전·다음 글" className="mt-10 divide-y border-y text-[15px]">
        {[
          { label: "이전 글", item: prev, icon: ChevronUp },
          { label: "다음 글", item: next, icon: ChevronDown },
        ].map(({ label, item, icon: Icon }) => (
          <div key={label} className="flex items-center gap-4 py-4">
            <span className="flex w-20 shrink-0 items-center gap-1 text-muted-foreground">
              <Icon className="size-4" aria-hidden /> {label}
            </span>
            {item ? (
              <Link href={`/notice/${item.id}`} className="truncate hover:text-brand">
                {item.title}
              </Link>
            ) : (
              <span className="text-muted-foreground">없음</span>
            )}
          </div>
        ))}
      </nav>
      <div className="mt-8 text-center">
        <Link href="/notice" className="inline-flex h-12 items-center gap-2 rounded-full border px-6 hover:border-brand hover:text-brand">
          <List className="size-4" /> 목록
        </Link>
      </div>
    </article>
  );
}
