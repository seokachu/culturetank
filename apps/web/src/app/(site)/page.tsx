import Image from "next/image";
import Link from "next/link";
import { Pin } from "lucide-react";
import { TankHero } from "@/components/tank/tank-map";
import { EventCard } from "@/components/event/event-card";
import { EmptyState } from "@/components/common/empty-state";
import { listEvents } from "@/server/services/events";
import { listNotices } from "@/server/services/notices";

// 방문 전에 가장 많이 찾는 세 가지
const visit = [
  { title: "야외 공원", text: "언제나 열려 있어요", href: "/guide", link: "이용안내 보기" },
  { title: "실내 시설", text: "화~일 10:00~18:00, 겨울(12~2월)에는 17:00까지. 월요일은 쉬어요.", href: "/notice", link: "휴관 공지 보기" },
  { title: "찾아오기", text: "6호선 월드컵경기장역 2번 출구에서 걸어서 7분", href: "/directions", link: "오시는길 보기" },
];

function SectionTitle({ title, href, more }: { title: string; href: string; more: string }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4 md:mb-6">
      <h2 className="text-[22px] leading-[1.35] md:text-[28px]">{title}</h2>
      <Link href={href} className="flex min-h-11 shrink-0 items-center font-semibold text-brand underline-offset-4 hover:underline">
        {more}
      </Link>
    </div>
  );
}

// SCR-001 메인 (FN-010, FN-011)
export default async function HomePage() {
  const [upcoming, { items: latestNotices }] = await Promise.all([listEvents("active", 3), listNotices({ pageSize: 5 })]);

  return (
    <>
      <TankHero />

      <section aria-label="방문 안내" className="border-b">
        <dl className="mx-auto grid max-w-[1200px] gap-6 px-4 py-8 md:grid-cols-3 md:gap-12 md:px-6 md:py-10">
          {visit.map((v) => (
            <div key={v.title}>
              <dt className="text-lg font-bold">{v.title}</dt>
              <dd className="mt-1 leading-relaxed">
                {v.text}
                <Link href={v.href} className="flex min-h-11 w-fit items-center font-semibold text-brand underline-offset-4 hover:underline">
                  {v.link}
                </Link>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="mx-auto max-w-[1200px] px-4 md:px-6">
        <section className="mt-16 md:mt-24">
          <SectionTitle title="요즘 행사" href="/event" more="행사 모두 보기" />
          {upcoming.length === 0 ? (
            <EmptyState title="등록된 행사가 없습니다" />
          ) : (
            <ul className="divide-y border-y">
              {upcoming.map((event) => (
                <li key={event.id}>
                  <EventCard event={event} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="mt-16 grid gap-x-12 md:mt-24 lg:grid-cols-[1fr_2fr]">
          <div className="flex items-end justify-between lg:block">
            <h2 className="text-[22px] leading-[1.35] md:text-[28px]">공지사항</h2>
            <Link href="/notice" className="flex min-h-11 w-fit items-center font-semibold text-brand underline-offset-4 hover:underline lg:mt-3">
              공지 모두 보기
            </Link>
          </div>
          <ul className="mt-4 divide-y border-y lg:mt-0">
            {latestNotices.map((n) => (
              <li key={n.id}>
                <Link href={`/notice/${n.id}`} className="flex min-h-14 items-center gap-2 py-4 text-[17px] hover:text-brand">
                  {n.isPinned && <Pin className="size-4 shrink-0 text-brand" aria-label="고정" />}
                  <span className="truncate">{n.title}</span>
                  {n.isNew && <span className="shrink-0 text-sm font-semibold text-brand">새 글</span>}
                  <time dateTime={n.date} className="ml-auto shrink-0 pl-3 text-sm text-muted-foreground tabular-nums">
                    {n.date.slice(5).replace("-", ".")}
                  </time>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section aria-labelledby="night-title" className="relative mt-16 md:mt-24">
        <Image src="/images/terrace_4_big.jpg" alt="밤에 불을 밝힌 공원과 월드컵경기장" width={1200} height={800} sizes="100vw" className="h-[420px] w-full object-cover md:h-[560px]" />
        <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/75 to-transparent pt-28 text-white">
          <div className="mx-auto flex max-w-[1200px] flex-wrap items-end justify-between gap-4 px-4 pb-20 md:px-6 md:pb-12">
            <h2 id="night-title" className="text-white text-[22px] leading-[1.35] md:text-[28px]">
              해가 지면 탱크에 불이 켜져요
            </h2>
            <Link href="/gallery" className="inline-flex h-12 items-center rounded-full bg-white px-6 font-semibold text-[#333333] hover:bg-white/85">
              공원 사진 보기
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
