import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CalendarX } from "lucide-react";
import { PageBody, PageHeader } from "@/components/common/page-header";
import { EmptyState } from "@/components/common/empty-state";
import { EventCard } from "@/components/event/event-card";
import { Skeleton } from "@/components/ui/skeleton";
import { listEvents } from "@/server/services/events";
import type { EventStatus } from "@/lib/dates";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "행사소식" };

const filters: { value: EventStatus | "all"; label: string }[] = [
  { value: "ongoing", label: "진행 중" },
  { value: "upcoming", label: "예정" },
  { value: "ended", label: "종료" },
  { value: "all", label: "전체" },
];

async function EventList({ searchParams }: { searchParams: PageProps<"/event">["searchParams"] }) {
  const { status: raw } = await searchParams;
  const status = filters.some((f) => f.value === raw) ? (raw as EventStatus | "all") : "ongoing";
  const list = await listEvents(status);

  return (
    <>
      <nav aria-label="행사 상태" className="mb-8 flex flex-wrap gap-2">
        {filters.map((f) => (
          <Link
            key={f.value}
            href={f.value === "ongoing" ? "/event" : `/event?status=${f.value}`}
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
          <p className="mb-5 text-lg font-bold">총 {list.length}개</p>
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((e, i) => (
              <li key={e.id}>
                <EventCard event={e} index={i} />
              </li>
            ))}
          </ul>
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
