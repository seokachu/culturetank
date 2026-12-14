import Image from "next/image";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { StatusBadge } from "@/components/event/status-badge";
import { FavoriteButton } from "@/components/event/favorite-button";
import { formatPeriod, type EventStatus, type ParkEvent } from "@/lib/sample-data";

export function EventCard({ event, favorite = false }: { event: ParkEvent & { status: EventStatus }; favorite?: boolean }) {
  return (
    <article className="group relative">
      <Link href={`/event/${event.id}`} className="block">
        <div className="overflow-hidden rounded-[24px_0_24px_24px] bg-muted">
          <Image
            src={event.image}
            alt=""
            width={600}
            height={400}
            sizes="(min-width: 1024px) 380px, (min-width: 768px) 50vw, 100vw"
            className={`aspect-[3/2] w-full object-cover transition-transform duration-300 group-hover:scale-105 ${event.status === "ended" ? "grayscale-[60%]" : ""}`}
          />
        </div>
        <StatusBadge status={event.status} className="mt-3" />
        <h3 className="mt-1.5 font-sans text-lg font-semibold group-hover:text-brand">{event.title}</h3>
        <p className="mt-0.5 flex items-center gap-1 text-sm text-muted-foreground">
          {formatPeriod(event.startDate, event.endDate)}
          <span aria-hidden>·</span>
          <MapPin className="size-3.5" aria-hidden />
          {event.place}
        </p>
      </Link>
      {event.status !== "ended" && (
        <div className="absolute top-3 right-3">
          <FavoriteButton initial={favorite} title={event.title} />
        </div>
      )}
    </article>
  );
}
