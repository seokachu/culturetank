import Link from "next/link";
import { StatusBadge } from "@/components/event/status-badge";
import { FavoriteButton } from "@/components/event/favorite-button";
import { EventImage } from "@/components/event/event-image";
import { formatPeriod } from "@/lib/dates";
import type { EventDTO } from "@/server/services/events";

type CardEvent = Pick<EventDTO, "id" | "title" | "startDate" | "endDate" | "place" | "image" | "status">;

// 행사 한 줄: 탱크 모양 사진 + 큰 날짜 + 제목
export function EventCard({ event }: { event: CardEvent }) {
  const ended = event.status === "ended";
  return (
    <article className="group relative grid grid-cols-[auto_1fr] items-center gap-4 py-5 md:gap-10 md:py-6">
      <EventImage
        src={event.image}
        alt=""
        width={400}
        height={400}
        sizes="(min-width: 768px) 176px, 96px"
        className={`size-24 rounded-full object-cover md:size-44 ${ended ? "grayscale" : ""}`}
      />
      <div className={`min-w-0 lg:grid lg:grid-cols-[21rem_1fr] lg:items-center lg:gap-x-10 ${ended ? "" : "pr-11 md:pr-16"}`}>
        <p className={`font-heading text-xl tabular-nums md:text-3xl ${ended ? "text-muted-foreground" : "text-title"}`}>{formatPeriod(event.startDate, event.endDate)}</p>
        <div>
        <h3 className="mt-1 font-sans text-lg leading-snug font-bold md:mt-2 md:text-2xl lg:mt-0">
          <Link href={`/event/${event.id}`} className="underline-offset-4 group-hover:underline after:absolute after:inset-0">
            {event.title}
          </Link>
        </h3>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground md:text-base">
          <StatusBadge status={event.status} />
          {event.place}
        </div>
        </div>
      </div>
      {/* FN-042: 종료된 행사는 관심 버튼을 숨긴다 */}
      {!ended && (
        <div className="absolute top-1/2 right-0 -translate-y-1/2">
          <FavoriteButton eventId={event.id} title={event.title} />
        </div>
      )}
    </article>
  );
}
