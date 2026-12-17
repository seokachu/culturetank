import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/server/db";
import { eventStatus, fromDateString, todayKST, toDateString, type EventStatus } from "@/lib/dates";
import { posterSrc } from "@/lib/poster";
import type { Event } from "@/generated/prisma/client";

export const EVENT_PAGE_SIZE = 9;

export type EventDTO = ReturnType<typeof toDTO>;

function toDTO(e: Event & { _count?: { favorites: number } }, today = todayKST()) {
  const startDate = toDateString(e.startDate);
  const endDate = toDateString(e.endDate);
  const paragraphs = e.content.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  return {
    id: e.id,
    title: e.title,
    startDate,
    endDate,
    time: e.time,
    place: e.place,
    target: e.target,
    fee: e.fee,
    contact: e.contact,
    // 비어 있으면 화면에서 포스터를 그린다
    image: posterSrc(e.imageUrl),
    imageUrl: e.imageUrl,
    summary: paragraphs[0] ?? "",
    paragraphs,
    content: e.content,
    sourceUrl: e.sourceUrl,
    source: e.sourceId === null ? null : e.sourceId.startsWith("PF") ? ("kopis" as const) : e.sourceId.startsWith("PARK") ? ("park" as const) : ("seoul" as const),
    status: eventStatus(startDate, endDate, today),
    favoriteCount: e._count?.favorites ?? 0,
  };
}

/** API-010 / FN-040: 진행 중·예정은 시작일 가까운 순, 종료는 종료일 최근 순 */
export async function listEvents(status: EventStatus | "all" | "active" = "all", limit?: number) {
  "use cache";
  cacheTag("events");
  cacheLife("hours");

  const today = fromDateString(todayKST());
  const where =
    status === "ongoing"
      ? { startDate: { lte: today }, endDate: { gte: today } }
      : status === "upcoming"
        ? { startDate: { gt: today } }
        : status === "ended"
          ? { endDate: { lt: today } }
          : status === "active"
            ? { endDate: { gte: today } }
            : {};

  const rows = await db.event.findMany({
    where: { deletedAt: null, ...where },
    orderBy: status === "ended" ? { endDate: "desc" } : { startDate: "asc" },
    take: limit,
    include: { _count: { select: { favorites: true } } },
  });
  const list = rows.map((r) => toDTO(r));
  if (status === "all") {
    // 전체: 진행 중·예정 먼저, 종료는 뒤에 최근 순
    return [...list.filter((e) => e.status !== "ended"), ...list.filter((e) => e.status === "ended").reverse()];
  }
  return list;
}

/** FN-040: 한 쪽씩 나눈다. 없는 페이지 번호면 마지막 페이지 */
export async function pageEvents(status: EventStatus | "all", requested: unknown, size = EVENT_PAGE_SIZE) {
  const list = await listEvents(status);
  const totalPages = Math.max(1, Math.ceil(list.length / size));
  const page = Math.min(Math.max(1, Math.floor(Number(requested)) || 1), totalPages);
  return { items: list.slice((page - 1) * size, page * size), total: list.length, page, totalPages };
}

/** API-011 */
export async function getEvent(id: number) {
  "use cache";
  cacheTag("events", `event-${id}`);
  cacheLife("hours");
  const e = await db.event.findFirst({ where: { id, deletedAt: null }, include: { _count: { select: { favorites: true } } } });
  return e ? toDTO(e) : null;
}

export async function eventIds() {
  "use cache";
  cacheTag("events");
  const rows = await db.event.findMany({ where: { deletedAt: null }, select: { id: true } });
  return rows.map((r) => r.id);
}

export { toDTO as toEventDTO };
