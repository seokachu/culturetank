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
  PROGRAM?: string;
  ETC_DESC?: string;
  ORG_LINK?: string;
  HMPG_ADDR?: string;
  STRTDATE?: string;
  END_DATE?: string;
};

const PARK_NAME = "문화비축기지";
const PHOTO_COUNT = 6;

const clean = (s = "") =>
  s
    .replace(/<[^>]*>/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

const cut = (s: string, max: number) => (s.length > max ? `${s.slice(0, max - 1).trimEnd()}…` : s);
const optional = (s?: string) => cut(clean(s), 100) || null;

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
  const title = cut(clean(r.TITLE).replace(/^\[문화비축기지\]\s*/, ""), 100);
  const startDate = dateOf(r.STRTDATE) ?? dateOf(r.DATE);
  const endDate = dateOf(r.END_DATE) ?? dateOf(r.DATE?.split("~")[1]?.trim()) ?? startDate;
  if (!sourceId || title.length < 2 || !startDate || !endDate || endDate < startDate) return null;

  const place = clean(r.PLACE)
    .replace(/^문화비축기지\s+(?=T\d|문화마당)/, "")
    .replace(/_/g, " ")
    .replace(/\s*\|\s*/g, ", ");
  // 공개 데이터에는 소개 글이 거의 없어서, 비어 있으면 종류만 적고 원래 안내로 연결한다
  const kind = clean(r.CODENAME).split(/[-/]/)[0].trim();
  const intro = [clean(r.PROGRAM), clean(r.ETC_DESC)].filter(Boolean);
  const content = intro.length ? intro.join("\n\n") : `${PARK_NAME} ${kind ? `${kind} ` : ""}행사입니다. 자세한 내용은 원래 안내에서 볼 수 있어요.`;

  return {
    sourceId,
    sourceUrl: safeUrl(r.ORG_LINK) ?? safeUrl(r.HMPG_ADDR),
    title,
    startDate,
    endDate,
    time: optional(r.PRO_TIME),
    place: cut(place || PARK_NAME, 50),
    target: optional(r.USE_TRGT),
    fee: optional(r.USE_FEE) ?? optional(r.IS_FREE),
    contact: optional(r.INQUIRY),
    content: content.slice(0, 20000),
  };
}

/** 포스터는 사용 조건을 확인하지 못해 가져오지 않고, 공원 사진을 돌려 쓴다 */
export const parkPhoto = (sourceId: string) => `/images/terrace_${(Number(sourceId) % PHOTO_COUNT) + 1}_big.jpg`;
