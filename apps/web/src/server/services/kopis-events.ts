import "server-only";
import { AppError } from "@/server/errors";
import { findExisting, isLocked, saveImported, type SyncResult } from "@/server/services/imported-events";
import { todayKST } from "@/lib/dates";
import { groupKopis, parseKopis, toKopisEvent, type KopisRow } from "@/lib/kopis-events";
import { PARK_NAME } from "@/lib/seoul-events";

const HOST = "http://www.kopis.or.kr/openApi/restful/pblprfr";
const ROWS = 100; // 한 번에 받을 수 있는 최대 건수
const MAX_PAGES = 20;
const FIRST_DAY = "20260101"; // 늘 같은 날부터 받아야 묶은 축제의 번호가 바뀌지 않는다

async function request(key: string, path: string, params: Record<string, string> = {}): Promise<KopisRow[]> {
  let rows: KopisRow[];
  try {
    const res = await fetch(`${HOST}${path}?${new URLSearchParams({ service: key, ...params })}`, { cache: "no-store", signal: AbortSignal.timeout(20_000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const xml = await res.text();
    if (!xml.includes("<dbs")) throw new Error("not xml");
    rows = parseKopis(xml);
  } catch (e) {
    // 주소에 인증키가 들어 있으므로 주소는 남기지 않는다
    console.error("KOPIS 요청 실패", e instanceof Error ? e.name : "unknown");
    throw new AppError("INTERNAL_ERROR", "공연예술통합전산망에 연결하지 못했어요. 잠시 후 다시 시도해 주세요");
  }
  // 오류도 200 으로 온다
  const code = rows[0]?.returncode;
  if (code) {
    console.error("KOPIS 응답 오류", code);
    throw new AppError("INTERNAL_ERROR", code === "02" ? "공연예술통합전산망 인증키가 올바르지 않아요" : "공연 정보를 받지 못했어요. 잠시 후 다시 시도해 주세요");
  }
  return rows;
}

async function fetchList(key: string) {
  const eddate = `${Number(todayKST().slice(0, 4)) + 1}1231`;
  const rows: KopisRow[] = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const got = await request(key, "", { stdate: FIRST_DAY, eddate, cpage: String(page), rows: String(ROWS), shprfnmfct: PARK_NAME });
    rows.push(...got);
    if (got.length < ROWS) break;
  }
  return rows;
}

/** FN-097: 공연예술통합전산망에서 우리 공원 공연을 가져온다. 인증키가 없으면 건너뛴다 */
export async function syncKopisEvents(): Promise<SyncResult | null> {
  const key = process.env.KOPIS_API_KEY?.trim();
  if (!key) return null;
  const incoming = groupKopis(await fetchList(key));
  const find = await findExisting(incoming);

  const result = { found: incoming.length, created: 0, updated: 0, kept: 0, limited: false };
  for (const e of incoming) {
    const old = find(e);
    // 바뀔 일이 없는 공연은 상세를 다시 받지 않는다
    if (isLocked(old) || (old && e.endDate < todayKST())) {
      result.kept++;
      continue;
    }
    const parts: KopisRow[] = [];
    // 한 번에 하나씩 받아 요청이 몰리지 않게 한다
    for (const p of e.parts) parts.push({ ...p, ...(await request(key, `/${p.mt20id}`))[0] });
    result[await saveImported(toKopisEvent({ ...e, parts }), old)]++;
  }
  return result;
}
