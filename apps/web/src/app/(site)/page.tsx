import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { PopBand, PopTankPicker } from "@/components/home/pop-home";
import { EventImage } from "@/components/event/event-image";
import { FavoriteButton } from "@/components/event/favorite-button";
import { EmptyState } from "@/components/common/empty-state";
import { formatPeriod } from "@/lib/dates";
import { eventStatusLabel } from "@/lib/labels";
import { listEvents } from "@/server/services/events";
import { listNotices } from "@/server/services/notices";
import "./home.css";

const panels = [
  { code: "T0", name: "문화마당", image: "/images/info_1.jpg", bg: "pink", lid: "yellow", out: "축제 한가득!", sticker: ["장터도", "열려요"] },
  { code: "T3", name: "탱크원형", image: "/images/info_4.jpg", bg: "mint", lid: "orange", out: "석유는 이제 없어요", sticker: ["옛날", "그대로"] },
  { code: "T6", name: "커뮤니티센터", image: "/images/terrace_2_big.jpg", bg: "blue", lid: "pink", out: "커피 한 잔 어때요", sticker: ["카페", "있어요"] },
];

const visit = [
  { title: "24시간", text: "야외 공원은 언제나 열려 있어요", href: "/guide" },
  { title: "10~18시", text: "실내 시설. 12~2월은 17시까지", href: "/guide" },
  { title: "월요일", text: "실내 시설이 쉬는 날이에요", href: "/notice" },
  { title: "걸어서 7분", text: "6호선 월드컵경기장역 2번 출구", href: "/directions" },
];

const eventColors = ["orange", "blue", "mint"];

// SCR-001 메인 (FN-010, FN-011). 메인에만 쓰는 팝 테마는 home.css (ADR-0013)
export default async function HomePage() {
  const [upcoming, { items: latestNotices }] = await Promise.all([listEvents("active", 3), listNotices({ pageSize: 5 })]);

  return (
    <div className="pop">
      <section className="hero">
        <div className="wrap">
          <h1 className="han">
            <span className="sr-only">문화비축기지, </span>
            오늘은 <em>탱크</em>에서
            <br />
            놀아 볼까?
          </h1>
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
                  <article className="ev" style={{ background: `var(--pop-${eventColors[i % 3]})` }}>
                    <div className="ev-pic">
                      <EventImage src={e.image} alt="" fill sizes="(min-width: 900px) 430px, 100vw" className="object-cover" />
                    </div>
                    <div className="ev-text">
                      <span className="tag">{eventStatusLabel[e.status]}</span>
                      <p className="ev-date han">{formatPeriod(e.startDate, e.endDate)}</p>
                      <h3>
                        <Link href={`/event/${e.id}`}>{e.title}</Link>
                      </h3>
                      <p>{e.place}</p>
                    </div>
                    <div className="ev-fav">
                      <FavoriteButton eventId={e.id} title={e.title} />
                    </div>
                  </article>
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
                  {n.isPinned && <i className="pin">고정</i>}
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
