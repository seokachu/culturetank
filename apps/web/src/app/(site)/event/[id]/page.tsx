import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ExternalLink, MapPin } from "lucide-react";
import { StatusBadge } from "@/components/event/status-badge";
import { FavoriteButton } from "@/components/event/favorite-button";
import { EventImage } from "@/components/event/event-image";
import { ShareButton } from "@/components/common/share-button";
import { formatPeriod } from "@/lib/dates";
import { eventIds, getEvent } from "@/server/services/events";
import { breadcrumbJsonLd, eventJsonLd, pageMetadata, summarize } from "@/lib/seo";
import { JsonLd } from "@/components/common/json-ld";

export async function generateStaticParams() {
  const ids = await eventIds();
  // Cache Components 는 최소 1개가 필요하다 (없으면 404 처리용 자리)
  return (ids.length ? ids : [0]).map((id) => ({ id: String(id) }));
}

export async function generateMetadata({ params }: PageProps<"/event/[id]">): Promise<Metadata> {
  const event = await getEvent(Number((await params).id));
  if (!event) return {};
  return pageMetadata({ title: event.title, description: summarize([event.title, formatPeriod(event.startDate, event.endDate), event.place, event.summary].filter(Boolean).join(", "), 150), path: `/event/${event.id}`, image: event.image });
}

// 공공데이터 이용 조건에 따라 표시하는 출처
const SOURCE_CREDIT = {
  seoul: "출처: 서울특별시 문화행사 정보 (공공누리 제1유형)",
  kopis: "출처: (재)예술경영지원센터 공연예술통합전산망(www.kopis.or.kr)",
};

// SCR-022 행사 상세 (FN-041)
export default async function EventDetailPage({ params }: PageProps<"/event/[id]">) {
  const event = await getEvent(Number((await params).id));
  if (!event) notFound();

  const info = [
    ["기간", formatPeriod(event.startDate, event.endDate)],
    ["시간", event.time],
    ["장소", event.place],
    ["대상", event.target],
    ["요금", event.fee],
    ["문의", event.contact],
  ].filter(([, v]) => v);

  return (
    <article>
      <JsonLd data={eventJsonLd(event)} />
      <JsonLd data={breadcrumbJsonLd([{ name: "행사소식", path: "/event" }, { name: event.title, path: `/event/${event.id}` }])} />
      <div className="surface -mt-24 border-b border-foreground bg-pop-blue pt-24">
        <div className="mx-auto max-w-[1360px] px-[18px] pt-8 pb-12 md:px-6 md:pt-12 md:pb-16">
      <Link href="/event" className="chip mb-6 gap-1">
        <ChevronLeft className="size-4" /> 행사소식
      </Link>
      <div className="grid gap-8 md:grid-cols-2 md:items-center md:gap-14">
        <EventImage src={event.image} alt="" width={1200} height={800} priority className="aspect-[4/3] w-full rounded-2xl border object-cover shadow-pop" />
        <div>
          <StatusBadge status={event.status} />
          <h1 className="mt-4 text-[clamp(2.4rem,5vw,4.5rem)] leading-[1.06]">{event.title}</h1>
          <p className="mt-4 text-lg leading-relaxed font-semibold">{event.summary}</p>
          <dl className="mt-6 rounded-2xl border bg-card px-5">
            {info.map(([k, v]) => (
              <div key={k} className="flex gap-4 border-[#111]/15 py-2.5 not-last:border-b-2">
                <dt className="w-12 shrink-0 font-extrabold">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-6 flex gap-2">
            {event.status !== "ended" && <FavoriteButton variant="full" eventId={event.id} title={event.title} />}
            <ShareButton title={event.title} />
          </div>
        </div>
      </div>

        </div>
      </div>

      <section className="mx-auto grid max-w-[1360px] gap-x-12 px-[18px] pt-12 pb-24 md:grid-cols-[1fr_2fr] md:px-6 md:pt-20 md:pb-32" aria-labelledby="event-body">
        <h2 id="event-body" className="title-lg">
          행사 소개
        </h2>
        <div className="mt-4 max-w-[40em] space-y-4 text-[17px] md:mt-0 leading-relaxed whitespace-pre-line">
          {(event.paragraphs.length > 1 ? event.paragraphs.slice(1) : event.paragraphs).map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap gap-3 md:col-start-2">
          {event.sourceUrl && (
            <a href={event.sourceUrl} target="_blank" rel="noopener noreferrer" className="btn">
              <ExternalLink className="size-4" /> 원래 안내 보기
            </a>
          )}
          <Link href="/directions" className="btn">
            <MapPin className="size-4" /> 오시는길
          </Link>
        </div>
        {event.sourceUrl && (
          <p className="mt-5 text-sm text-muted-foreground md:col-start-2">
            {[event.source && SOURCE_CREDIT[event.source], event.image.startsWith("/images/terrace_") && "사진은 공원 전경이에요"].filter(Boolean).join(", ")}
          </p>
        )}
      </section>
    </article>
  );
}
