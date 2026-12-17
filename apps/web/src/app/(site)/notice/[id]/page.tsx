import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronDown, ChevronUp, Download, List } from "lucide-react";
import { NoticeViewCounter } from "@/components/notice/view-counter";
import { dotDate } from "@/lib/dates";
import { getNotice, noticeIds } from "@/server/services/notices";

export async function generateStaticParams() {
  const ids = await noticeIds();
  return (ids.length ? ids : [0]).map((id) => ({ id: String(id) }));
}

export async function generateMetadata({ params }: PageProps<"/notice/[id]">): Promise<Metadata> {
  const n = await getNotice(Number((await params).id));
  return n ? { title: n.title, description: n.content.slice(0, 120), openGraph: { title: n.title } } : {};
}

const formatSize = (b: number) => (b > 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)}MB` : `${Math.ceil(b / 1024)}KB`);

// SCR-031 공지 상세 (FN-031)
export default async function NoticeDetailPage({ params }: PageProps<"/notice/[id]">) {
  const notice = await getNotice(Number((await params).id));
  if (!notice) notFound();

  return (
    <article className="mx-auto max-w-[800px] px-4 pt-6 pb-20 md:px-6 md:pt-10 md:pb-28">
      <NoticeViewCounter id={notice.id} />
      <Link href="/notice" className="inline-flex min-h-11 items-center text-muted-foreground underline-offset-4 hover:underline">
        공지사항
      </Link>
      <h1 className="mt-2 font-sans text-[1.75rem] leading-snug font-extrabold md:text-[2.5rem]">{notice.title}</h1>
      <p className="mt-3 flex gap-3 border-b pb-5 text-sm text-muted-foreground">
        <time dateTime={notice.date}>{dotDate(notice.date)}</time>
        <span>조회 {notice.viewCount.toLocaleString()}</span>
      </p>

      <div className="space-y-4 py-8 text-[17px] leading-relaxed whitespace-pre-line">{notice.content}</div>

      {notice.files.length > 0 && (
        <section aria-label="첨부파일" className="rounded-2xl bg-muted p-4">
          <ul className="space-y-1">
            {notice.files.map((f) => (
              <li key={f.id}>
                <a href={`/api/files/${f.id}`} className="flex min-h-11 items-center gap-2 hover:text-brand">
                  <Download className="size-4" aria-hidden />
                  {f.fileName}
                  <span className="text-sm text-muted-foreground">{formatSize(f.size)}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <nav aria-label="이전·다음 글" className="mt-10 divide-y border-y text-[15px]">
        {[
          { label: "이전 글", item: notice.prev, icon: ChevronUp },
          { label: "다음 글", item: notice.next, icon: ChevronDown },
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
