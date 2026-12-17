import "server-only";
import { revalidateTag } from "next/cache";
import { db } from "@/server/db";
import { AppError } from "@/server/errors";
import { findExisting, isLocked, saveImported, type SyncResult } from "@/server/services/imported-events";
import { fromDateString, todayKST } from "@/lib/dates";
import { PARK_CODE, PARK_SITE, parkContent, parkPostUrl, parseParkDetail, sharesWord, toParkPost, type ParkNewsRow, type ParkPost } from "@/lib/park-news";
import { PARK_NAME } from "@/lib/seoul-events";

const LIST = `${PARK_SITE}/story/news/list.do`;
const PAGES = 2; // 한 쪽에 10개. 매일 확인하므로 최근 20개면 충분하다

async function request(url: string, init?: RequestInit) {
  try {
    const res = await fetch(url, { ...init, cache: "no-store", signal: AbortSignal.timeout(20_000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return { res, text: await res.text() };
  } catch (e) {
    console.error("공원 새소식 요청 실패", e instanceof Error ? e.message : "unknown");
    throw new AppError("INTERNAL_ERROR", "서울의 공원 새소식에 연결하지 못했어요. 잠시 후 다시 시도해 주세요");
  }
}

const changedLayout = () => {
  console.error("공원 새소식 화면 모양이 바뀜");
  return new AppError("INTERNAL_ERROR", "서울의 공원 새소식을 읽지 못했어요");
};

/** 게시판 화면이 하는 것과 같이, 첫 화면에서 받은 값으로 목록을 요청한다 */
async function fetchPosts(): Promise<ParkPost[]> {
  const { res, text } = await request(LIST);
  const token = text.match(/"_csrf"\s*:\s*"([^"]+)"/)?.[1];
  if (!token) throw changedLayout();
  const cookie = res.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");
  const today = todayKST();
  const posts: ParkPost[] = [];
  for (let page = 1; page <= PAGES; page++) {
    const body = new URLSearchParams({ currentPage: String(page), searchTp: "", searchWd: "", SH_C_START_DATE: "", SH_C_END_DATE: "", SH_C_CODE: "", SH_C_PARK_CODE: PARK_CODE, _csrf: token });
    const list = await request(LIST, { method: "POST", body, headers: { cookie, "x-requested-with": "XMLHttpRequest" } });
    let rows: ParkNewsRow[] | undefined;
    try {
      rows = (JSON.parse(list.text) as { commonList?: ParkNewsRow[] }).commonList;
    } catch {}
    if (!Array.isArray(rows)) throw changedLayout();
    posts.push(...rows.flatMap((r) => toParkPost(r, today) ?? []));
  }
  return [...new Map(posts.map((p) => [p.id, p])).values()];
}

/** FN-098: 서울의 공원 새소식에서 우리 공원의 공지와 행사를 가져온다 */
export async function syncParkNews(): Promise<SyncResult> {
  const posts = (await fetchPosts()).reverse(); // 오래된 글부터 넣어 번호가 날짜 순서와 맞게 한다
  const result: SyncResult = { found: posts.length, created: 0, updated: 0, kept: 0, limited: false };

  const oldNotices = await db.notice.findMany({ where: { sourceId: { in: posts.map((p) => p.id) } } });
  const events = posts.filter((p) => p.kind === "event").map((p) => ({ ...p, sourceId: `PARK${p.id}`, startDate: p.startDate!, endDate: p.endDate! }));
  const find = await findExisting(events);
  const sameDay = await db.event.findMany({ where: { startDate: { in: events.map((e) => fromDateString(e.startDate)) } }, select: { sourceId: true, sourceUrl: true, title: true, endDate: true, startDate: true } });

  let noticeChanged = false;
  for (const post of posts) {
    const event = events.find((e) => e.id === post.id);
    const old = event && find(event);
    const oldNotice = oldNotices.find((n) => n.sourceId === post.id);
    const isDuplicate =
      !!event &&
      sameDay.some(
        (e) =>
          e.sourceId !== event.sourceId &&
          (e.sourceUrl?.includes(`bIdx=${post.id}`) ||
            (+e.startDate === +fromDateString(event.startDate) && +e.endDate === +fromDateString(event.endDate) && sharesWord(e.title, event.title))),
      );
    if (isLocked(old) || isDuplicate || oldNotice?.isEdited || oldNotice?.deletedAt) {
      result.kept++;
      continue;
    }

    const detail = parseParkDetail((await request(parkPostUrl(post.id))).text);
    if (!detail) throw changedLayout();
    const content = parkContent(post, detail);

    if (event) {
      const { sourceId, title, startDate, endDate } = event;
      result[await saveImported({ sourceId, title, startDate, endDate, sourceUrl: parkPostUrl(post.id), time: null, place: PARK_NAME, target: null, fee: null, contact: null, content }, old)]++;
    } else if (!oldNotice) {
      // 동시에 두 번 실행돼도 한 번만 들어간다 (sourceId unique)
      const r = await db.notice.createMany({ data: [{ sourceId: post.id, title: post.title, content, createdAt: new Date(`${post.date}T10:00:00+09:00`) }], skipDuplicates: true });
      result[r.count ? "created" : "kept"]++;
      noticeChanged ||= r.count > 0;
    } else if (oldNotice.title !== post.title || oldNotice.content !== content) {
      const r = await db.notice.updateMany({ where: { id: oldNotice.id, isEdited: false, deletedAt: null }, data: { title: post.title, content } });
      result[r.count ? "updated" : "kept"]++;
      if (r.count) revalidateTag(`notice-${oldNotice.id}`, { expire: 0 });
      noticeChanged ||= r.count > 0;
    } else result.kept++;
  }
  if (noticeChanged) revalidateTag("notices", { expire: 0 });
  return result;
}
