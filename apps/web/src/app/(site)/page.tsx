import Link from "next/link";
import { ChevronRight, Clock, Info, MapPin, MessageCircleQuestion, Pin } from "lucide-react";
import { HeroSlider } from "@/components/home/hero-slider";
import { EventCard } from "@/components/event/event-card";
import { EmptyState } from "@/components/common/empty-state";
import { favoriteEventIds, isNew, listEvents, listNotices } from "@/lib/sample-data";

const quickLinks = [
  { href: "/guide", label: "이용안내", icon: Clock },
  { href: "/directions", label: "오시는길", icon: MapPin },
  { href: "/park-info", label: "공원안내", icon: Info },
  { href: "/inquiry/new", label: "문의하기", icon: MessageCircleQuestion },
];

function SectionTitle({ title, href, more }: { title: string; href: string; more: string }) {
  return (
    <div className="mb-4 flex items-end justify-between">
      <h2 className="text-2xl md:text-[28px]">{title}</h2>
      <Link href={href} className="flex min-h-11 items-center gap-0.5 text-sm text-muted-foreground hover:text-brand">
        {more} <ChevronRight className="size-4" />
      </Link>
    </div>
  );
}

// SCR-001 메인 (FN-010, FN-011)
export default function HomePage() {
  const upcoming = listEvents("all")
    .filter((e) => e.status !== "ended")
    .slice(0, 3);
  const latestNotices = listNotices().slice(0, 5);

  return (
    <div className="mx-auto max-w-[1200px] px-4 pt-4 md:px-6 md:pt-8">
      <h1 className="sr-only">문화비축기지</h1>
      <HeroSlider />

      <nav aria-label="바로가기" className="mt-6 grid grid-cols-4 gap-2 md:mt-8 md:gap-4">
        {quickLinks.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="flex flex-col items-center gap-2 rounded-2xl bg-bg-subtle py-4 text-sm transition-colors hover:text-brand md:flex-row md:justify-center md:py-6 md:text-base"
          >
            <Icon className="size-6 text-brand" aria-hidden />
            {label}
          </Link>
        ))}
      </nav>

      <section className="mt-14">
        <SectionTitle title="지금 열리는 행사" href="/event" more="전체보기" />
        {upcoming.length === 0 ? (
          <EmptyState title="등록된 행사가 없습니다" />
        ) : (
          <ul className="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0">
            {upcoming.map((event) => (
              <li key={event.id} className="w-[78%] shrink-0 snap-start md:w-auto">
                <EventCard event={event} favorite={favoriteEventIds.includes(event.id)} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="mt-14 grid gap-10 md:grid-cols-[3fr_2fr] md:gap-12">
        <section>
          <SectionTitle title="공지사항" href="/notice" more="더보기" />
          <ul className="divide-y border-y">
            {latestNotices.map((n) => (
              <li key={n.id}>
                <Link href={`/notice/${n.id}`} className="flex min-h-13 items-center gap-2 py-3.5 hover:text-brand">
                  {n.pinned && (
                    <span className="flex shrink-0 items-center gap-0.5 text-xs font-semibold text-brand">
                      <Pin className="size-3" aria-hidden /> 고정
                    </span>
                  )}
                  <span className="flex-1 truncate">{n.title}</span>
                  {isNew(n.date) && <span className="shrink-0 text-xs font-semibold text-rose-text">N</span>}
                  <time dateTime={n.date} className="shrink-0 text-sm text-muted-foreground tabular-nums">
                    {n.date.slice(5).replace("-", ".")}
                  </time>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="visit-title" className="rounded-[24px_0_24px_24px] bg-brand-subtle p-6 md:p-8">
          <h2 id="visit-title" className="text-2xl text-brand">
            오늘 방문하세요
          </h2>
          <dl className="mt-4 space-y-3 text-[15px]">
            <div className="flex gap-3">
              <dt className="w-16 shrink-0 font-semibold">야외 공원</dt>
              <dd>24시간 개방</dd>
            </div>
            <div className="flex gap-3">
              <dt className="w-16 shrink-0 font-semibold">실내 시설</dt>
              <dd>화~일 10:00~17:00 (동절기)</dd>
            </div>
            <div className="flex gap-3">
              <dt className="w-16 shrink-0 font-semibold">휴관</dt>
              <dd>매주 월요일</dd>
            </div>
          </dl>
          <Link
            href="/directions"
            className="mt-6 inline-flex h-12 items-center gap-1 rounded-full bg-primary px-6 text-primary-foreground hover:bg-brand-strong"
          >
            오시는길 보기 <ChevronRight className="size-4" />
          </Link>
        </section>
      </div>
    </div>
  );
}
