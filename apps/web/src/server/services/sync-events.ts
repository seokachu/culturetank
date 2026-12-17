import "server-only";
import { revalidateTag } from "next/cache";
import { AppError } from "@/server/errors";
import { syncKopisEvents } from "@/server/services/kopis-events";
import { syncParkNews } from "@/server/services/park-news";
import { syncSeoulEvents } from "@/server/services/seoul-events";

const SOURCES = [
  { name: "서울시 행사", sync: syncSeoulEvents },
  { name: "공연예술통합전산망 공연", sync: syncKopisEvents },
  { name: "서울의 공원 새소식", sync: syncParkNews },
];

/**
 * API-902, API-113 / FN-096, FN-097, FN-098: 공개 데이터와 공원 새소식에서 우리 공원 행사와 공지를 가져온다.
 * 한 곳이 실패해도 다른 곳은 저장하고, 모두 실패했을 때만 오류를 낸다.
 * 차례대로 실행해야 뒤에 오는 쪽이 앞에서 넣은 같은 행사를 알아본다.
 */
export async function syncEvents() {
  const total = { found: 0, created: 0, updated: 0, kept: 0, limited: false, failed: [] as string[] };
  let error: unknown;
  let done = 0;
  for (const { name, sync } of SOURCES) {
    try {
      const r = await sync();
      if (!r) continue;
      done++;
      total.found += r.found;
      total.created += r.created;
      total.updated += r.updated;
      total.kept += r.kept;
      total.limited ||= r.limited;
    } catch (e) {
      // 요청 실패는 가져오는 쪽에서 이유를 남긴다. 그 밖의 오류(DB 등)만 여기서 남긴다
      if (!(e instanceof AppError)) console.error(`${name} 저장 실패`, e);
      error ??= e;
      total.failed.push(name);
    }
  }
  // 중간에 실패했어도 그 전에 저장된 행사가 있을 수 있다
  if (total.created || total.updated || total.failed.length) revalidateTag("events", { expire: 0 });
  if (error && !done) throw error;
  return total;
}
