import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, MapPin } from "lucide-react";
import { StatusBadge } from "@/components/event/status-badge";
import { FavoriteButton } from "@/components/event/favorite-button";
import { ShareButton } from "@/components/common/share-button";
import { events, favoriteEventIds, formatPeriod, getEvent, getEventStatus } from "@/lib/sample-data";

export function generateStaticParams() {
  return events.map((e) => ({ id: String(e.id) }));
}

export async function generateMetadata({ params }: PageProps<"/event/[id]">): Promise<Metadata> {
  const event = getEvent(Number((await params).id));
  if (!event) return {};
  return { title: event.title, description: event.summary, openGraph: { images: [event.image] } };
}

// SCR-022 행사 상세 (FN-041)
export default async function EventDetailPage({ params }: PageProps<"/event/[id]">) {
  const event = getEvent(Number((await params).id));
  if (!event) notFound();
  const status = getEventStatus(event);

  const info = [
    ["기간", formatPeriod(event.startDate, event.endDate).replace(/^/, event.startDate.slice(0, 4) + ". ")],
    ["시간", event.time],
    ["장소", event.place],
    ["대상", event.target],
    ["요금", event.fee],
    ["문의", event.contact],
  ];

  return (
    <article className="mx-auto max-w-[1000px] px-4 py-6 md:px-6 md:py-10">
      <Link href="/event" className="mb-4 inline-flex min-h-11 items-center gap-1 text-sm text-muted-foreground hover:text-brand">
        <ChevronLeft className="size-4" /> 행사소식
      </Link>
      <div className="grid gap-8 md:grid-cols-2 md:gap-12">
        <Image
          src={event.image}
          alt=""
          width={1200}
          height={800}
          priority
          className="aspect-[4/3] w-full rounded-[24px_0_24px_24px] object-cover"
        />
        <div>
          <StatusBadge status={status} />
          <h1 className="mt-2 text-3xl leading-tight md:text-4xl">{event.title}</h1>
          <p className="mt-3 text-muted-foreground">{event.summary}</p>
          <dl className="mt-6 divide-y border-y text-[15px]">
            {info.map(([k, v]) => (
              <div key={k} className="flex gap-4 py-3">
                <dt className="w-12 shrink-0 font-semibold">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-6 flex gap-2">
            {status !== "ended" && <FavoriteButton variant="full" title={event.title} initial={favoriteEventIds.includes(event.id)} />}
            <ShareButton title={event.title} />
          </div>
        </div>
      </div>

      <section className="mt-12 border-t pt-8" aria-labelledby="event-body">
        <h2 id="event-body" className="text-2xl">
          행사 소개
        </h2>
        <div className="mt-4 space-y-4 text-[17px] leading-relaxed">
          {event.content.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <Link
          href="/directions"
          className="mt-8 inline-flex h-12 items-center gap-2 rounded-full border px-6 hover:border-brand hover:text-brand"
        >
          <MapPin className="size-4" /> 오시는길
        </Link>
      </section>
    </article>
  );
}
