import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, MapPin } from "lucide-react";
import { StatusBadge } from "@/components/event/status-badge";
import { FavoriteButton } from "@/components/event/favorite-button";
import { EventImage } from "@/components/event/event-image";
import { ShareButton } from "@/components/common/share-button";
import { dotDate, formatPeriod } from "@/lib/dates";
import { eventIds, getEvent } from "@/server/services/events";

export async function generateStaticParams() {
  const ids = await eventIds();
  // Cache Components 는 최소 1개가 필요하다 (없으면 404 처리용 자리)
  return (ids.length ? ids : [0]).map((id) => ({ id: String(id) }));
}

export async function generateMetadata({ params }: PageProps<"/event/[id]">): Promise<Metadata> {
  const event = await getEvent(Number((await params).id));
  if (!event) return {};
  return { title: event.title, description: event.summary, openGraph: { images: [event.image] } };
}

// SCR-022 행사 상세 (FN-041)
export default async function EventDetailPage({ params }: PageProps<"/event/[id]">) {
  const event = await getEvent(Number((await params).id));
  if (!event) notFound();

  const period = event.startDate === event.endDate ? dotDate(event.startDate) : `${dotDate(event.startDate)} ~ ${formatPeriod(event.endDate, event.endDate)}`;
  const info = [
    ["기간", period],
    ["시간", event.time],
    ["장소", event.place],
    ["대상", event.target],
    ["요금", event.fee],
    ["문의", event.contact],
  ].filter(([, v]) => v);

  return (
    <article className="mx-auto max-w-[1200px] px-4 pt-6 pb-20 md:px-6 md:pt-10 md:pb-28">
      <Link href="/event" className="mb-4 inline-flex min-h-11 items-center gap-1 text-sm text-muted-foreground hover:text-brand">
        <ChevronLeft className="size-4" /> 행사소식
      </Link>
      <div className="grid gap-8 md:grid-cols-2 md:items-center md:gap-16">
        <EventImage src={event.image} alt="" width={1200} height={800} priority className="aspect-[4/3] w-full rounded-leaf object-cover" />
        <div>
          <StatusBadge status={event.status} />
          <h1 className="mt-3 text-[28px] leading-[1.3] md:text-4xl md:leading-[1.3]">{event.title}</h1>
          <p className="mt-4 text-[17px] leading-relaxed">{event.summary}</p>
          <dl className="mt-6 divide-y border-y text-[15px]">
            {info.map(([k, v]) => (
              <div key={k} className="flex gap-4 py-3">
                <dt className="w-12 shrink-0 font-semibold">{k}</dt>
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

      <section className="mt-12 grid gap-x-12 border-t pt-8 md:mt-20 md:grid-cols-[1fr_2fr] md:pt-12" aria-labelledby="event-body">
        <h2 id="event-body" className="text-[22px] leading-[1.35] md:text-[28px]">
          행사 소개
        </h2>
        <div className="mt-4 max-w-[40em] space-y-4 text-[17px] md:mt-0 leading-relaxed whitespace-pre-line">
          {(event.paragraphs.length > 1 ? event.paragraphs.slice(1) : event.paragraphs).map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <Link href="/directions" className="mt-8 inline-flex h-12 w-fit items-center md:col-start-2 gap-2 rounded-full border px-6 hover:border-brand hover:text-brand">
          <MapPin className="size-4" /> 오시는길
        </Link>
      </section>
    </article>
  );
}
