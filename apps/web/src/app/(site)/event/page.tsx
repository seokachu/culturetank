import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CalendarX } from "lucide-react";
import { PageBody, PageHeader } from "@/components/common/page-header";
import { Pagination } from "@/components/common/pagination";
import { EmptyState } from "@/components/common/empty-state";
import { EventCard } from "@/components/event/event-card";
import { Skeleton } from "@/components/ui/skeleton";
import { pageEvents } from "@/server/services/events";
import type { EventStatus } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "행사소식",
  description: "문화비축기지에서 열리는 공연, 전시, 축제, 체험 행사의 일정과 장소를 확인하세요.",
  path: "/event",
});

const filters: { value: EventStatus | "all"; label: string }[] = [
  { value: "ongoing", label: "진행 중" },
  { value: "upcoming", label: "예정" },
  { value: "ended", label: "종료" },
  { value: "all", label: "전체" },
];

async function EventList({ searchParams }: { searchParams: PageProps<"/event">["searchParams"] }) {
  const { status: raw, page: rawPage } = await searchParams;
  // 처음 열었을 때 진행 중인 행사가 없으면 예정부터 보여준다
  const status = filters.some((f) => f.value === raw) ? (raw as EventStatus | "all") : (await pageEvents("ongoing", 1)).total > 0 ? "ongoing" : "upcoming";
  const { items: list, total, page, totalPages } = await pageEvents(status, rawPage);
  // 쪽을 넘기면 화면 맨 위가 아니라 목록이 시작되는 곳으로 간다
  const hrefFor = (p: number) => `/event?${new URLSearchParams({ status, page: String(p) })}#list`;

  return (
    <>
      <nav id="list" aria-label="행사 상태" className="scroll-mt-28 mb-8 flex flex-wrap gap-2">
        {filters.map((f) => (
          <Link
            key={f.value}
            href={`/event?status=${f.value}`}
            scroll={false}
            aria-current={status === f.value ? "page" : undefined}
            className={cn(
              "chip", status === f.value && "chip-on",
            )}
          >
            {f.label}
          </Link>
        ))}
      </nav>
      {list.length === 0 ? (
        <EmptyState icon={CalendarX} title="해당하는 행사가 없습니다">
          <Link href="/event?status=all" scroll={false} className="text-brand underline underline-offset-4">
            전체 행사 보기
          </Link>
        </EmptyState>
      ) : (
        <>
          <p className="mb-5 text-lg font-bold">총 {total}개</p>
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((e, i) => (
              <li key={e.id}>
                <EventCard event={e} index={i} />
              </li>
            ))}
          </ul>
          <Pagination page={page} totalPages={totalPages} hrefFor={hrefFor} />
        </>
      )}
    </>
  );
}

function ListSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {[0, 1, 2].map((i) => (
        <Skeleton key={i} className="h-[480px] rounded-3xl border" />
      ))}
    </div>
  );
}

// SCR-021 행사소식 목록 (FN-040)
export default function EventPage({ searchParams }: PageProps<"/event">) {
  return (
    <>
      <PageHeader title="행사소식" description="문화비축기지에서 열리는 공연·전시·장터를 확인하세요." crumbs={[{ label: "공원소식" }, { label: "행사소식" }]} />
      <PageBody>
        <Suspense fallback={<ListSkeleton />}>
          <EventList searchParams={searchParams} />
        </Suspense>
      </PageBody>
    </>
  );
}
