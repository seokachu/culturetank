import "server-only";
import { db } from "@/server/db";
import { addDays, fromDateString, todayKST } from "@/lib/dates";
import { sendPush } from "@/server/services/push";

/**
 * API-900 / FN-082: 내일 시작하는 관심 행사 알림.
 * 같은 회원·행사에는 한 번만(PushLog), 실패하면 다음 실행에서 빠진 대상을 다시 보낸다.
 */
export async function sendEventReminders() {
  const tomorrow = fromDateString(addDays(todayKST(), 1));
  const favorites = await db.eventFavorite.findMany({
    where: {
      event: { startDate: tomorrow, deletedAt: null },
      user: { notifyEvent: true, devices: { some: {} } },
    },
    include: { event: { select: { id: true, title: true, place: true } } },
  });

  let sent = 0;
  let skipped = 0;
  for (const f of favorites) {
    const already = await db.pushLog.findFirst({ where: { userId: f.userId, type: "EVENT_REMINDER", eventId: f.eventId } });
    if (already) {
      skipped++;
      continue;
    }
    try {
      await sendPush(f.userId, {
        type: "EVENT_REMINDER",
        eventId: f.eventId,
        title: "내일 시작해요",
        body: `${f.event.title} · ${f.event.place}`,
        url: `/event/${f.eventId}`,
      });
      sent++;
    } catch (e) {
      console.error("행사 알림 실패", f.userId, f.eventId, e);
    }
  }
  return { targets: favorites.length, sent, skipped };
}
