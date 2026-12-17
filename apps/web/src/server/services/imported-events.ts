import "server-only";
import { db } from "@/server/db";
import { fromDateString, toDateString } from "@/lib/dates";
import { isSameEvent, parkPhoto } from "@/lib/seoul-events";
import type { Event } from "@/generated/prisma/client";

export type SyncResult = { found: number; created: number; updated: number; kept: number; limited: boolean };
type Key = { sourceId: string; title: string; startDate: string; endDate: string };
type Imported = Key & { sourceUrl: string | null; time: string | null; place: string; target: string | null; fee: string | null; contact: string | null; content: string };
type Existing = { event: Event; isDuplicate: boolean } | undefined;

/** 이미 가져온 행사, 또는 다른 곳에서 온 같은 행사를 찾는다 (삭제한 행사 포함) */
export async function findExisting(items: Key[]) {
  const rows = await db.event.findMany({
    where: { OR: [{ sourceId: { in: items.map((e) => e.sourceId) } }, { startDate: { in: items.map((e) => fromDateString(e.startDate)) } }] },
  });
  return (e: Key): Existing => {
    const own = rows.find((r) => r.sourceId === e.sourceId);
    if (own) return { event: own, isDuplicate: false };
    const ids = new Set(items.map((i) => i.sourceId));
    const other = rows.find((r) => !ids.has(r.sourceId ?? "") && isSameEvent(e, { title: r.title, startDate: toDateString(r.startDate), endDate: toDateString(r.endDate) }));
    return other && { event: other, isDuplicate: true };
  };
}

/** 다시 덮어쓰면 안 되는 행사: 관리자가 고쳤거나 지웠거나, 다른 곳에서 이미 등록된 행사 */
export const isLocked = (old: Existing) => !!old && (old.isDuplicate || old.event.isEdited || !!old.event.deletedAt);

export async function saveImported(e: Imported, old: Existing): Promise<"created" | "updated" | "kept"> {
  const data = { ...e, startDate: fromDateString(e.startDate), endDate: fromDateString(e.endDate) };
  if (!old) {
    // 동시에 두 번 실행돼도 한 번만 들어간다 (sourceId unique)
    const r = await db.event.createMany({ data: [{ ...data, imageUrl: parkPhoto(e.sourceId) }], skipDuplicates: true });
    return r.count ? "created" : "kept";
  }
  const { event } = old;
  const changed = (Object.keys(data) as (keyof typeof data)[]).some((k) => String(event[k] ?? "") !== String(data[k] ?? ""));
  if (!changed || isLocked(old)) return "kept";
  const r = await db.event.updateMany({ where: { id: event.id, isEdited: false, deletedAt: null }, data });
  return r.count ? "updated" : "kept";
}
