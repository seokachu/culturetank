import Image from "next/image";
import Link from "next/link";
import { ChevronRight, Clock, Info, MapPin, MessageCircleQuestion, Pin } from "lucide-react";
import { StatusBadge } from "@/components/event/status-badge";
import { sampleEvents, sampleNotices } from "@/lib/sample-data";

const quickLinks = [
  { href: "/guide", label: "운영시간", icon: Clock },
  { href: "/directions", label: "오시는길", icon: MapPin },
  { href: "/park-info", label: "공원안내", icon: Info },
  { href: "/inquiry/new", label: "문의하기", icon: MessageCircleQuestion },
];

function SectionTitle({ title, href, more }: { title: string; href: string; more: string }) {
  return (
    <div className="mb-4 flex items-end justify-between">
      <h2 className="text-2xl md:text-[26px]">{title}</h2>
      <Link href={href} className="flex min-h-11 items-center gap-0.5 text-sm text-muted-foreground hover:text-brand">
        {more} <ChevronRight className="size-4" />
      </Link>
    </div>
  );
}

// SCR-001 메인
export default function HomePage() {
  return (
    <div className="mx-auto max-w-[1200px] px-4 md:px-6">
      {/* 히어로 */}
      <section className="relative mt-4 overflow-hidden rounded-[24px_0_24px_24px] md:mt-8">
        <Image
          src="/images/terrace_1_big.jpg"
          alt="문화비축기지 전경"
          width={1600}
          height={900}
          priority
          className="h-[320px] w-full object-cover md:h-[440px]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        <div className="absolute bottom-0 left-0 p-6 text-white md:p-10">
          <h1 className="text-[32px] leading-tight md:text-5xl">
            석유 대신
            <br />
            문화를 채운 공원
          </h1>
          <p className="mt-2 text-sm opacity-90 md:text-base">40년 닫혀 있던 석유비축기지의 새 이름</p>
        </div>
      </section>

      {/* 바로가기 */}
      <nav aria-label="바로가기" className="mt-6 grid grid-cols-4 gap-2 md:mt-8 md:gap-4">
        {quickLinks.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="flex flex-col items-center gap-2 rounded-2xl bg-bg-subtle py-4 text-sm transition-colors hover:text-brand md:flex-row md:justify-center md:py-5 md:text-base"
          >
            <Icon className="size-6 text-brand" />
            {label}
          </Link>
        ))}
      </nav>

      <div className="mt-10 grid gap-10 md:grid-cols-[2fr_1fr] md:gap-12">
        {/* 지금 열리는 행사 */}
        <section>
          <SectionTitle title="지금 열리는 행사" href="/event" more="전체보기" />
          <ul className="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0">
            {sampleEvents.slice(0, 2).map((event) => (
              <li key={event.id} className="w-[260px] shrink-0 snap-start md:w-auto">
                <Link href={`/event/${event.id}`} className="group block">
                  <div className="overflow-hidden rounded-2xl">
                    <Image
                      src={event.image}
                      alt=""
                      width={600}
                      height={400}
                      className="aspect-[3/2] w-full object-cover transition-transform group-hover:scale-105"
                    />
                  </div>
                  <StatusBadge status={event.status} className="mt-3" />
                  <h3 className="mt-1 font-sans text-lg font-semibold group-hover:text-brand">{event.title}</h3>
                  <p className="text-sm text-muted-foreground">
                    {event.period} · {event.place}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* 공지사항 */}
        <section>
          <SectionTitle title="공지사항" href="/notice" more="더보기" />
          <ul className="divide-y border-y">
            {sampleNotices.map((notice) => (
              <li key={notice.id}>
                <Link href={`/notice/${notice.id}`} className="flex min-h-12 items-center gap-2 py-3 hover:text-brand">
                  {notice.pinned && (
                    <span className="flex items-center gap-0.5 text-xs font-semibold text-brand">
                      <Pin className="size-3" /> 고정
                    </span>
                  )}
                  <span className="flex-1 truncate">{notice.title}</span>
                  <time className="text-sm text-muted-foreground">{notice.date}</time>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
