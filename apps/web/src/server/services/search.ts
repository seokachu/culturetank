import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/server/db";
import { toEventDTO } from "@/server/services/events";
import { toKSTDate } from "@/lib/dates";

/** API-030 / FN-002: 공지·행사·FAQ 각 최대 5개 + 종류별 결과 수 */
export async function searchAll(q: string) {
  "use cache";
  cacheTag("notices", "events", "faqs");
  cacheLife("minutes");
  const contains = { contains: q, mode: "insensitive" as const };
  const noticeWhere = { deletedAt: null, OR: [{ title: contains }, { content: contains }] };
  const eventWhere = { deletedAt: null, OR: [{ title: contains }, { content: contains }, { place: contains }] };
  const faqWhere = { OR: [{ question: contains }, { answer: contains }] };

  const [notices, noticeCount, events, eventCount, faqs, faqCount] = await Promise.all([
    db.notice.findMany({ where: noticeWhere, orderBy: { createdAt: "desc" }, take: 5, select: { id: true, title: true, createdAt: true } }),
    db.notice.count({ where: noticeWhere }),
    db.event.findMany({ where: eventWhere, orderBy: { startDate: "desc" }, take: 5 }),
    db.event.count({ where: eventWhere }),
    db.faq.findMany({ where: faqWhere, take: 5, select: { id: true, question: true, answer: true } }),
    db.faq.count({ where: faqWhere }),
  ]);
  return {
    notices: { items: notices.map((n) => ({ id: n.id, title: n.title, date: toKSTDate(n.createdAt) })), total: noticeCount },
    events: { items: events.map((e) => toEventDTO(e)), total: eventCount },
    faqs: { items: faqs, total: faqCount },
  };
}
