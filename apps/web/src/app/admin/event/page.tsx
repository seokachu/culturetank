import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageTitle } from "@/components/admin/admin-page-title";
import { SyncEventsButton } from "@/components/admin/sync-events-button";
import { Pagination } from "@/components/common/pagination";
import { StatusBadge } from "@/components/event/status-badge";
import { EventImage } from "@/components/event/event-image";
import { formatPeriod } from "@/lib/dates";
import { pageAdmin } from "@/server/page-auth";
import { pageEvents } from "@/server/services/events";

export const metadata: Metadata = { title: "행사 관리" };

// SCR-082 행사 관리 목록
export default async function AdminEventPage({ searchParams }: PageProps<"/admin/event">) {
  if (!(await pageAdmin())) return null;
  const { items: list, page, totalPages } = await pageEvents("all", (await searchParams).page, 20);
  return (
    <>
      <AdminPageTitle title="행사 관리" newHref="/admin/event/new" newLabel="행사 등록">
        <SyncEventsButton />
      </AdminPageTitle>
      {list.length === 0 ? (
        <p className="rounded-2xl border bg-card p-8 text-center text-muted-foreground">등록된 행사가 없습니다</p>
      ) : (
        <ul className="divide-y overflow-hidden rounded-2xl border bg-card">
          {list.map((e) => (
            <li key={e.id}>
              <Link href={`/admin/event/${e.id}`} className="flex items-center gap-4 p-3 hover:bg-muted/50 focus-visible:focus-inset">
                <EventImage src={e.image} alt="" width={96} height={64} className="h-16 w-24 shrink-0 rounded-lg object-cover" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <StatusBadge status={e.status} />
                    <span className="truncate font-medium">{e.title}</span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {formatPeriod(e.startDate, e.endDate)} · {e.place}
                    {e.source && ` · ${e.source === "kopis" ? "공연예술통합전산망" : "서울시"}에서 가져옴`}
                  </p>
                </div>
                <span className="hidden text-sm text-muted-foreground sm:block">관심 {e.favoriteCount}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Pagination page={page} totalPages={totalPages} hrefFor={(p) => `/admin/event?page=${p}`} />
    </>
  );
}
