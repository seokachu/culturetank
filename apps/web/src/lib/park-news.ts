// "서울의 공원" 새소식 게시판의 문화비축기지 글 → 우리 공지·행사 형식 (FN-098)
import { addDays } from "@/lib/dates";
import { cleanText, cut, PARK_NAME } from "@/lib/seoul-events";

export const PARK_SITE = "https://parks.seoul.go.kr";
export const PARK_CODE = "C23"; // 게시판에서 문화비축기지를 가리키는 값
const KEEP_DAYS = 90; // 이보다 오래된 글은 새로 넣지 않는다

export type ParkNewsRow = { B_IDX?: number | string; B_TITLE?: string; B_DATE?: string; C_CODE?: string | null; C_PARK_CODE?: string | null; C_START_DATE?: string | null; C_END_DATE?: string | null };
export type ParkPost = { id: string; title: string; date: string; startDate: string | null; endDate: string | null; kind: "notice" | "event" };

const dateOf = (s?: string | null) => (/^\d{4}-\d{2}-\d{2}$/.test(s?.trim() ?? "") ? s!.trim() : null);

// 행사 분야로 올라오지만 실제로는 공원 이용 공지인 글
const NOTICE_WORDS = /이용 ?안내|미운영|통제|폐쇄|중단|휴업|휴관|휴무|공사|점검|변경|취소|연기|모집|일정 ?안내|주차/;
const EVENT_CODES = ["행사", "공연", "전시"];

export const parkPostUrl = (id: string) => `${PARK_SITE}/story/news/detailView.do?bIdx=${id}`;

/** 목록 한 줄을 읽는다. 우리 공원 글이 아니거나 오래됐거나 끝난 행사면 null */
export function toParkPost(r: ParkNewsRow, today: string): ParkPost | null {
  const id = String(r.B_IDX ?? "");
  const date = dateOf(r.B_DATE);
  if (!/^\d+$/.test(id) || !date || r.C_PARK_CODE?.trim() !== PARK_NAME || date < addDays(today, -KEEP_DAYS)) return null;
  let title = cleanText(r.B_TITLE).replace(/^\[문화비축기지\]\s*/, "");
  const startDate = dateOf(r.C_START_DATE);
  const endDate = dateOf(r.C_END_DATE) ?? startDate;
  const isEvent = EVENT_CODES.includes(r.C_CODE?.trim() ?? "") && !NOTICE_WORDS.test(title) && !!startDate && !!endDate && endDate >= startDate;
  if (isEvent) {
    if (endDate < today) return null;
    title = title.replace(/\s*\([\d.~\s]+\)\s*$/, ""); // 끝에 붙은 "(12.19.)"
  }
  if (title.length < 2) return null;
  return { id, title: cut(title, 100), date, startDate, endDate, kind: isEvent ? "event" : "notice" };
}

/** 글 HTML을 줄바꿈만 남긴 글자로 바꾼다 */
export function htmlToText(html: string) {
  return html
    .replace(/<(script|style)[\s\S]*?<\/\1>|<!--[\s\S]*?-->/gi, "")
    .replace(/\s+/g, " ")
    .replace(/<a\b[^>]*href="(https?:\/\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (_, href: string, inner: string) => {
      const text = cleanText(inner);
      return /^https?:/.test(text) || !text ? ` ${href} ` : `${text} ${href} `;
    })
    .replace(/<\/t[hd]>\s*(?=<t[hd])/gi, ": ")
    .replace(/<br\s*\/?>|<\/(p|div|tr|li|h\d|table)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;|&#160;/g, " ")
    .replace(/&rarr;/g, "→")
    .replace(/&middot;/g, "·")
    .replace(/&(?:lsquo|rsquo|#0?39);/g, "'")
    .replace(/&(?:ldquo|rdquo|quot);/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, n: string) => (Number(n) <= 0x10ffff ? String.fromCodePoint(Number(n)) : ""))
    .replace(/&amp;/g, "&")
    .split("\n")
    .map((l) => l.replace(/\s+/g, " ").trim())
    // 담당자 개인 휴대전화는 옮기지 않는다
    .filter((l) => !/01[016789][-. ]?\d{3,4}[-. ]?\d{4}/.test(l))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** 상세 화면에서 본문과 공공누리 유형을 읽는다. 화면 모양이 바뀌어 본문을 못 찾으면 null */
export function parseParkDetail(html: string) {
  const body = html.match(/<div class="cont">([\s\S]*?)<!-- 공공누리 유형 추가 -->/)?.[1];
  if (body === undefined) return null;
  return { text: htmlToText(body), license: Number(html.match(/kogl\.or\.kr\/info\/licenseType(\d)\.do/)?.[1]) || null };
}

/**
 * 공공누리 제1·2유형은 글자만 뽑아 옮겨도 된다(비영리 사이트).
 * 변경을 금지한 제3·4유형과 표시가 없는 글은 제목과 기간만 적고 원래 글로 연결한다.
 */
export function parkContent(post: ParkPost, detail: { text: string; license: number | null }) {
  const canCopy = (detail.license === 1 || detail.license === 2) && detail.text.length >= 10;
  const period = post.startDate && `기간: ${post.startDate.replaceAll("-", ".")}${post.endDate && post.endDate !== post.startDate ? ` ~ ${post.endDate.replaceAll("-", ".")}` : ""}`;
  const body = canCopy
    ? detail.text.slice(0, 18_000)
    : [post.kind === "event" ? `${PARK_NAME}에서 열리는 행사입니다.` : period, "자세한 내용은 원래 안내에서 볼 수 있어요."].filter(Boolean).join("\n\n");
  // 행사는 출처와 원래 안내 링크를 상세 화면이 따로 보여 준다
  return post.kind === "event" ? body : `${body}\n\n출처: 서울의 공원 새소식${canCopy ? ` (공공누리 제${detail.license}유형)` : ""}\n${parkPostUrl(post.id)}`;
}

const COMMON = new Set([PARK_NAME, "페스티벌", "콘서트", "특별전", "서울시", "코리아"]);
const words = (s: string) => (s.toLowerCase().match(/[\p{L}]{3,}/gu) ?? []).filter((w) => !COMMON.has(w));
/** 기간이 같고 제목에 같은 낱말이 있으면 같은 행사로 본다 (넷플릭스 10주년 넷플잔치 = 넷플릭스 코리아 넷플잔치) */
export function sharesWord(a: string, b: string) {
  const other = new Set(words(b));
  return words(a).some((w) => other.has(w));
}
