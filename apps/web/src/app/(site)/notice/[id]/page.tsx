import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronDown, ChevronLeft, ChevronUp, Download, List } from "lucide-react";
import { LinkedText } from "@/components/common/linked-text";
import { NoticeViewCounter } from "@/components/notice/view-counter";
import { dotDate } from "@/lib/dates";
import { getNotice, noticeIds } from "@/server/services/notices";
import { breadcrumbJsonLd, pageMetadata, summarize } from "@/lib/seo";
import { JsonLd } from "@/components/common/json-ld";

export async function generateStaticParams() {
  const ids = await noticeIds();
  return (ids.length ? ids : [0]).map((id) => ({ id: String(id) }));
}

export async function generateMetadata({ params }: PageProps<"/notice/[id]">): Promise<Metadata> {
  const n = await getNotice(Number((await params).id));
  return n ? pageMetadata({ title: n.title, description: summarize(n.content), path: `/notice/${n.id}`, article: { publishedTime: n.date } }) : {};
}

const formatSize = (b: number) => (b > 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)}MB` : `${Math.ceil(b / 1024)}KB`);

// SCR-031 공지 상세 (FN-031)
export default async function NoticeDetailPage({ params }: PageProps<"/notice/[id]">) {
  const notice = await getNotice(Number((await params).id));
  if (!notice) notFound();

  return (
    <article>
      <JsonLd data={breadcrumbJsonLd([{ name: "공지사항", path: "/notice" }, { name: notice.title, path: `/notice/${notice.id}` }])} />
      <NoticeViewCounter id={notice.id} />
      <div className="surface -mt-24 border-b border-foreground bg-pop-mint pt-24">
        <div className="mx-auto max-w-[908px] px-[18px] pt-8 pb-10 md:px-6 md:pt-12 md:pb-14">
      <Link href="/notice" className="chip gap-1">
        <ChevronLeft className="size-4" /> 공지사항
      </Link>
      <h1 className="mt-5 text-[clamp(2rem,5vw,3.75rem)] leading-[1.12]">{notice.title}</h1>
      <p className="mt-4 flex gap-4 font-semibold">
        <time dateTime={notice.date}>{dotDate(notice.date)}</time>
        <span>조회 {notice.viewCount.toLocaleString()}</span>
      </p>

        </div>
      </div>

      <div className="mx-auto max-w-[908px] px-[18px] pt-4 pb-24 md:px-6 md:pt-8 md:pb-32">
      <div className="space-y-4 py-8 text-[17px] leading-relaxed whitespace-pre-line"><LinkedText text={notice.content} /></div>

      {notice.files.length > 0 && (
        <section aria-label="첨부파일" className="box p-4">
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
              <Link href={`/notice/${item.id}`} className="truncate font-bold hover:underline">
                {item.title}
              </Link>
            ) : (
              <span className="text-muted-foreground">없음</span>
            )}
          </div>
        ))}
      </nav>
      <div className="mt-8 text-center">
        <Link href="/notice" className="btn">
          <List className="size-4" /> 목록
        </Link>
      </div>
      </div>
    </article>
  );
}
