import "server-only";
import { revalidateTag } from "next/cache";
import { db } from "@/server/db";
import { AppError } from "@/server/errors";
import { fromDateString } from "@/lib/dates";
import { isParkEvent, parkPhoto, toParkEvent, type SeoulEventRow } from "@/lib/seoul-events";

const HOST = "http://openapi.seoul.go.kr:8088"; // https 를 지원하지 않는다
const SERVICE = "culturalEventInfo";
const PAGE = 1000; // 한 번에 받을 수 있는 최대 건수
const PARALLEL = 4;
const SAMPLE_KEY = "sample"; // 누구나 쓰는 시험용 키. 한 번에 5건까지만 준다

type Body = { RESULT?: { CODE?: string; MESSAGE?: string }; [SERVICE]?: { list_total_count: number; RESULT?: { CODE?: string }; row?: SeoulEventRow[] } };

async function fetchPage(key: string, from: number, to: number, title = "") {
  const filter = title ? `%20/${encodeURIComponent(title)}/` : "";
  let text: string;
  try {
    const res = await fetch(`${HOST}/${key}/json/${SERVICE}/${from}/${to}/${filter}`, { cache: "no-store", signal: AbortSignal.timeout(20_000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    text = await res.text();
  } catch (e) {
    // 주소에 인증키가 들어 있으므로 주소는 남기지 않는다
    console.error("서울시 행사 요청 실패", e instanceof Error ? e.name : "unknown");
    throw new AppError("INTERNAL_ERROR", "서울시 데이터에 연결하지 못했어요. 잠시 후 다시 시도해 주세요");
  }
  // 인증키 오류는 json 으로 요청해도 XML 로 온다
  let body: Body | null = null;
  try {
    body = JSON.parse(text) as Body;
  } catch {}
  const data = body?.[SERVICE];
  if (data) return { total: data.list_total_count, rows: data.row ?? [] };

  const code = body?.RESULT?.CODE ?? text.match(/<CODE>([\w-]+)<\/CODE>/)?.[1] ?? "unknown";
  if (code === "INFO-200") return { total: 0, rows: [] }; // 해당하는 데이터 없음
  console.error("서울시 행사 응답 오류", code);
  throw new AppError("INTERNAL_ERROR", code === "INFO-100" ? "서울시 인증키가 올바르지 않아요" : "서울시 데이터를 받지 못했어요. 잠시 후 다시 시도해 주세요");
}

async function fetchParkRows(key: string) {
  if (key === SAMPLE_KEY) return (await fetchPage(key, 1, 5, "문화비축기지")).rows;
  const first = await fetchPage(key, 1, PAGE);
  const rows = [...first.rows];
  const starts: number[] = [];
  for (let from = PAGE + 1; from <= first.total; from += PAGE) starts.push(from);
  for (let i = 0; i < starts.length; i += PARALLEL) {
    const pages = await Promise.all(starts.slice(i, i + PARALLEL).map((from) => fetchPage(key, from, from + PAGE - 1)));
    pages.forEach((p) => rows.push(...p.rows));
  }
  return rows;
}

/**
 * API-902, API-113 / FN-096: 서울시 문화행사에서 우리 공원 행사를 가져온다.
 * 관리자가 고친 행사(isEdited)와 지운 행사는 건드리지 않고, 서울시 쪽에서 사라진 행사도 지우지 않는다.
 */
export async function syncSeoulEvents() {
  const key = process.env.SEOUL_OPEN_API_KEY?.trim() || SAMPLE_KEY;
  const rows = (await fetchParkRows(key)).filter(isParkEvent);
  const incoming = new Map(rows.map(toParkEvent).flatMap((e) => (e ? [[e.sourceId, e] as const] : [])));
  const existing = new Map(
    (await db.event.findMany({ where: { sourceId: { in: [...incoming.keys()] } } })).map((e) => [e.sourceId, e]),
  );

  const result = { found: incoming.size, created: 0, updated: 0, kept: 0, limited: key === SAMPLE_KEY };
  for (const e of incoming.values()) {
    const data = { ...e, startDate: fromDateString(e.startDate), endDate: fromDateString(e.endDate) };
    const old = existing.get(e.sourceId);
    if (!old) {
      // 동시에 두 번 실행돼도 한 번만 들어간다 (sourceId unique)
      const r = await db.event.createMany({ data: [{ ...data, imageUrl: parkPhoto(e.sourceId) }], skipDuplicates: true });
      result.created += r.count;
      continue;
    }
    const changed = (Object.keys(data) as (keyof typeof data)[]).some((k) => String(old[k] ?? "") !== String(data[k] ?? ""));
    if (!changed || old.isEdited || old.deletedAt) {
      result.kept++;
      continue;
    }
    const r = await db.event.updateMany({ where: { id: old.id, isEdited: false, deletedAt: null }, data });
    result.updated += r.count;
  }
  if (result.created || result.updated) revalidateTag("events", { expire: 0 });
  return result;
}
