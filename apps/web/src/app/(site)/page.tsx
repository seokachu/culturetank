import { Suspense, type CSSProperties } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PopBand, PopTankPicker } from "@/components/home/pop-home";
import { TodayPark, TodayParkSkeleton } from "@/components/home/today-park";
import { PinBadge } from "@/components/common/pin-badge";
import { EventCard } from "@/components/event/event-card";
import { EmptyState } from "@/components/common/empty-state";
import { listEvents } from "@/server/services/events";
import { listNotices } from "@/server/services/notices";
import { JsonLd } from "@/components/common/json-ld";
import { pageMetadata, SITE_DESCRIPTION, siteJsonLd } from "@/lib/seo";
import "./home.css";

const panels = [
  { code: "T0", name: "문화마당", image: "/images/tank_t0.svg", bg: "pink", lid: "yellow", out: "축제 한가득!", sticker: ["장터도", "열려요"] },
  { code: "T3", name: "탱크원형", image: "/images/tank_t3.svg", bg: "mint", lid: "orange", out: "석유는 이제 없어요", sticker: ["옛날", "그대로"] },
  { code: "T6", name: "커뮤니티센터", image: "/images/terrace_2_big.jpg", bg: "blue", lid: "pink", out: "커피 한 잔 어때요", sticker: ["카페", "있어요"] },
];

const visit = [
  { title: "24시간", text: "야외 공원은 언제나 열려 있어요", href: "/guide" },
  { title: "무료 투어", text: "화·목·금·토 10시, 15시 해설 투어", href: "/guide" },
  { title: "탱크 안은", text: "전시나 공연이 있을 때 열려요", href: "/event" },
  { title: "걸어서 10분", text: "6호선 월드컵경기장역 2·3번 출구", href: "/directions" },
];

export const metadata: Metadata = pageMetadata({ description: SITE_DESCRIPTION, path: "/" });

// SCR-001 메인 (FN-010, FN-011, FN-012). 메인에만 쓰는 팝 테마는 home.css (ADR-0013)
export default async function HomePage() {
  const [upcoming, { items: latestNotices }] = await Promise.all([listEvents("active", 3), listNotices({ pageSize: 5 })]);

  return (
    <div className="pop">
      <JsonLd data={siteJsonLd} />
      <section className="hero">
        <div className="wrap">
          <div className="hero-top">
            <h1 className="han">
              <span className="sr-only">문화비축기지, </span>
              오늘은 <em>탱크</em>에서
              <br />
              놀아 볼까?
            </h1>
            <Suspense fallback={<TodayParkSkeleton />}>
              <TodayPark />
            </Suspense>
          </div>
          <ul className="panels">
            {panels.map((p) => (
              <li key={p.code}>
                <Link
                  href={`/park-info#${p.code}`}
                  aria-label={`${p.code} ${p.name} 보기`}
                  className="panel"
                  style={{ background: `var(--pop-${p.bg})`, "--lid": `var(--pop-${p.lid})` } as CSSProperties}
                >
                  <span className="can">
                    <span className="can-hole" />
                    <span className="can-out">{p.out}</span>
                    <span className="can-body">
                      <Image src={p.image} alt="" fill priority sizes="320px" className="object-cover" />
                    </span>
                    <span className="can-lid" />
                  </span>
                  <span className="sticker">
                    {p.sticker[0]}
                    <br />
                    {p.sticker[1]}
                  </span>
                  <span className="panel-name han">
                    {p.code} {p.name}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <PopBand />

      <section className="block-section" aria-labelledby="pick-title">
        <div className="wrap">
          <div className="head">
            <h2 id="pick-title" className="han">
              어느 탱크부터 갈까?
            </h2>
          </div>
          <PopTankPicker />
        </div>
      </section>

      <section className="block-section" aria-labelledby="event-title">
        <div className="wrap">
          <div className="head">
            <h2 id="event-title" className="han">
              요즘 이런 거 해요
            </h2>
            <Link href="/event" className="pill">
              행사 모두 보기
            </Link>
          </div>
          {upcoming.length === 0 ? (
            <EmptyState title="등록된 행사가 없습니다" />
          ) : (
            <ul className="events">
              {upcoming.map((e, i) => (
                <li key={e.id}>
                  <EventCard event={e} index={i} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="block-section" aria-labelledby="visit-title">
        <div className="wrap">
          <div className="head">
            <h2 id="visit-title" className="han">
              가기 전에 요것만!
            </h2>
          </div>
          <ul className="visit">
            {visit.map((v) => (
              <li key={v.title}>
                <Link href={v.href} className="tile">
                  <b className="han">{v.title}</b>
                  {v.text}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="block-section" aria-labelledby="notice-title">
        <div className="wrap">
          <div className="head">
            <h2 id="notice-title" className="han">
              알려 드려요
            </h2>
            <Link href="/notice" className="pill">
              공지 모두 보기
            </Link>
          </div>
          <ul className="news">
            {latestNotices.map((n) => (
              <li key={n.id}>
                <Link href={`/notice/${n.id}`}>
                  {n.isPinned && <PinBadge />}
                  {n.isNew && <i>새 글</i>}
                  <span className="truncate">{n.title}</span>
                  <time dateTime={n.date}>{n.date.slice(5).replace("-", ".")}</time>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Link href="/gallery" className="night">
        <Image src="/images/terrace_4_big.jpg" alt="밤에 불을 밝힌 탱크와 월드컵경기장" fill sizes="100vw" className="object-cover" />
        <span className="sticker">
          밤 사진
          <br />
          보러 가기
        </span>
        <h2 className="han">
          <span className="wrap block">
            밤엔 탱크가
            <br />
            반짝반짝
          </span>
        </h2>
      </Link>
    </div>
  );
}
