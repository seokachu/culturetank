// 서울 열린데이터광장 "서울시 문화행사 정보"(culturalEventInfo) → 우리 행사 형식 (FN-096)

export type SeoulEventRow = {
  CODENAME?: string;
  TITLE?: string;
  DATE?: string;
  PLACE?: string;
  USE_TRGT?: string;
  USE_FEE?: string;
  IS_FREE?: string;
  INQUIRY?: string;
  PRO_TIME?: string;
  MAIN_IMG?: string;
  PROGRAM?: string;
  ETC_DESC?: string;
  ORG_LINK?: string;
  HMPG_ADDR?: string;
  STRTDATE?: string;
  END_DATE?: string;
};

export const PARK_NAME = "문화비축기지";
export const SEOUL_POSTER = "https://culture.seoul.go.kr/cmmn/file/getImage.do?atchFileId=";

export const cleanText = (s = "") =>
  s
    .replace(/<[^>]*>/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

export const cut = (s: string, max: number) => (s.length > max ? `${s.slice(0, max - 1).trimEnd()}…` : s);
export const optionalText = (s?: string) => cut(cleanText(s), 100) || null;

/** 주소창에 넣어도 되는 http(s) 주소만 통과 */
function safeUrl(s?: string) {
  try {
    const u = new URL((s ?? "").trim());
    return u.protocol === "https:" || u.protocol === "http:" ? u.href : null;
  } catch {
    return null;
  }
}

function dateOf(s?: string) {
  const d = s?.slice(0, 10) ?? "";
  return /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(`${d}T00:00:00Z`)) ? d : null;
}

/** 우리 공원 행사인지: 장소에 공원 이름이 있거나 제목이 "[문화비축기지]"로 시작 */
export const isParkEvent = (r: SeoulEventRow) => !!r.PLACE?.includes(PARK_NAME) || !!r.TITLE?.trim().startsWith(`[${PARK_NAME}]`);

/** 필요한 값이 없으면 null (건너뛴다) */
export function toParkEvent(r: SeoulEventRow) {
  const sourceId = r.HMPG_ADDR?.match(/[?&]cultcode=(\d+)/)?.[1];
  const title = cut(cleanText(r.TITLE).replace(/^\[문화비축기지\]\s*/, ""), 100);
  const startDate = dateOf(r.STRTDATE) ?? dateOf(r.DATE);
  const endDate = dateOf(r.END_DATE) ?? dateOf(r.DATE?.split("~")[1]?.trim()) ?? startDate;
  if (!sourceId || title.length < 2 || !startDate || !endDate || endDate < startDate) return null;

  const place = cleanText(r.PLACE)
    .replace(/^문화비축기지\s+(?=T\d|문화마당)/, "")
    .replace(/_/g, " ")
    .replace(/\s*\|\s*/g, ", ");
  // 공개 데이터에는 소개 글이 거의 없어서, 비어 있으면 종류만 적고 원래 안내로 연결한다
  const kind = cleanText(r.CODENAME).split(/[-/]/)[0].trim();
  const intro = [cleanText(r.PROGRAM), cleanText(r.ETC_DESC)].filter(Boolean);
  const content = intro.length ? intro.join("\n\n") : `${PARK_NAME} ${kind ? `${kind} ` : ""}행사입니다. 자세한 내용은 원래 안내에서 볼 수 있어요.`;

  return {
    sourceId,
    sourceUrl: safeUrl(r.ORG_LINK) ?? safeUrl(r.HMPG_ADDR),
    title,
    startDate,
    endDate,
    time: optionalText(r.PRO_TIME),
    place: cut(place || PARK_NAME, 50),
    target: optionalText(r.USE_TRGT),
    fee: optionalText(r.USE_FEE) ?? optionalText(r.IS_FREE),
    contact: optionalText(r.INQUIRY),
    content: content.slice(0, 20000),
    imageUrl: seoulPoster(r.MAIN_IMG),
  };
}

/** 서울시가 제3저작권자 없음, 공공누리 제1유형(출처표시)으로 공개한 포스터만 쓴다. 작은 그림(thumb) 대신 원본 주소로 */
export function seoulPoster(s?: string) {
  const id = s?.startsWith(SEOUL_POSTER) && s.slice(SEOUL_POSTER.length).match(/^\w+/)?.[0];
  return id ? SEOUL_POSTER + id : null;
}

const plain = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
type Named = { title: string; startDate: string; endDate: string };
/** 다른 곳에서 온 같은 행사인지: 기간이 같고 한쪽 제목이 다른 쪽에 들어 있다 */
export function isSameEvent(a: Named, b: Named) {
  const [x, y] = [plain(a.title), plain(b.title)];
  return a.startDate === b.startDate && a.endDate === b.endDate && !!x && !!y && (x.includes(y) || y.includes(x));
}
