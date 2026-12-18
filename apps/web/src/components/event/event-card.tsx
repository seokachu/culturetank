import Link from "next/link";
import { StatusBadge } from "@/components/event/status-badge";
import { FavoriteButton } from "@/components/event/favorite-button";
import { EventPoster } from "@/components/event/event-poster";
import { formatPeriod } from "@/lib/dates";
import { cn } from "@/lib/utils";
import type { EventDTO } from "@/server/services/events";

type CardEvent = Pick<EventDTO, "id" | "title" | "startDate" | "endDate" | "place" | "image" | "status">;

const colors = ["bg-pop-orange", "bg-pop-blue", "bg-pop-mint", "bg-pop-pink"];

// 행사 카드. index로 면 색을 번갈아 쓰고, 종료된 행사는 회색으로 둔다.
export function EventCard({ event, index = 0 }: { event: CardEvent; index?: number }) {
  const ended = event.status === "ended";
  return (
    <article className={cn("ev", ended ? "bg-[#e4dfd3]" : colors[index % colors.length])}>
      {/* 모바일에서는 카드 아래 글이 화면 밖일 때가 많아, 포스터 쪽에서도 끝난 행사임을 알 수 있게 한다 */}
      <div className={cn("ev-pic", ended && "ev-pic-ended")}>
        <EventPoster event={event} />
        {ended && (
          <span className="ev-ended-stamp font-heading" aria-hidden>
            종료된 행사
          </span>
        )}
      </div>
      <div className="ev-text">
        <StatusBadge status={event.status} className="mb-3" />
        <p className="ev-date">
          {/* 연도는 작게, 날짜는 크게 */}
          {formatPeriod(event.startDate, event.endDate)
            .split(/(\d{4}\.)/)
            .map((part, i) => (i % 2 ? <small key={i}>{part}</small> : part))}
        </p>
        <h3>
          <Link href={`/event/${event.id}`}>{event.title}</Link>
        </h3>
        <p>{event.place}</p>
      </div>
      {/* FN-042: 종료된 행사는 관심 버튼을 숨긴다 */}
      {!ended && (
        <div className="ev-fav">
          <FavoriteButton eventId={event.id} title={event.title} />
        </div>
      )}
    </article>
  );
}
