// 공연예술통합전산망(KOPIS) 공연 목록·상세 → 우리 행사 형식 (FN-097)
import { cleanText, cut, optionalText, PARK_NAME } from "@/lib/seoul-events";

export type KopisRow = Record<string, string>;
export type KopisEvent = { sourceId: string; title: string; startDate: string; endDate: string; parts: KopisRow[] };

/** <db> 하나가 공연 하나. 값이 한 겹이라 XML 라이브러리 없이 읽는다 */
export function parseKopis(xml: string): KopisRow[] {
  return [...xml.matchAll(/<db>([\s\S]*?)<\/db>/g)].map(([, body]) => {
    const row: KopisRow = {};
    for (const [, tag, value] of body.matchAll(/<(\w+)>([^<]*)<\/\1>/g)) {
      const v = cleanText(value);
      // 예매처처럼 여러 번 나오는 값은 쉼표로 잇는다
      if (v) row[tag] = row[tag] ? `${row[tag]}, ${v}` : v;
    }
    return row;
  });
}

const dateOf = (s = "") => (/^\d{4}\.\d{2}\.\d{2}$/.test(s) ? s.replaceAll(".", "-") : null);
const idNumber = (r: KopisRow) => Number(r.mt20id.slice(2));
const days = (a: string, b: string) => (Date.parse(b) - Date.parse(a)) / 86_400_000;

/**
 * 공연 목록을 행사로 묶는다. "제9회 OO축제, 1부"처럼 회차마다 따로 등록된 축제는
 * 쉼표 앞 이름이 같고 2주 안에 이어지면 하나로 합친다. 번호는 가장 먼저 등록된 공연의 것을 쓴다.
 */
export function groupKopis(rows: KopisRow[]): KopisEvent[] {
  const valid = rows
    .filter((r) => /^PF\d+$/.test(r.mt20id ?? "") && r.fcltynm?.startsWith(PARK_NAME) && (r.prfnm?.length ?? 0) >= 2)
    .flatMap((r) => {
      const start = dateOf(r.prfpdfrom);
      const end = dateOf(r.prfpdto) ?? start;
      return start && end && end >= start ? [{ r, start, end }] : [];
    })
    .sort((a, b) => a.start.localeCompare(b.start) || idNumber(a.r) - idNumber(b.r));

  const groups: { key: string; startDate: string; endDate: string; parts: KopisRow[] }[] = [];
  for (const { r, start, end } of valid) {
    const key = r.prfnm.includes(",") ? r.prfnm.split(",")[0].replace(/\s/g, "") : r.mt20id;
    const same = groups.findLast((g) => g.key === key && days(g.endDate, start) <= 14);
    if (same) {
      same.parts.push(r);
      if (end > same.endDate) same.endDate = end;
    } else groups.push({ key, startDate: start, endDate: end, parts: [r] });
  }
  return groups.map(({ startDate, endDate, parts }) => {
    const first = parts.reduce((a, b) => (idNumber(b) < idNumber(a) ? b : a));
    return { sourceId: first.mt20id, title: cut(parts.length > 1 ? first.prfnm.split(",")[0].trim() : first.prfnm, 100), startDate, endDate, parts };
  });
}

/** "문화비축기지 (2번 탱크 실내공연장)" → "T2 실내공연장" */
const placeOf = (r: KopisRow) =>
  (r.fcltynm ?? "")
    .replace(PARK_NAME, "")
    .replace(/[()]/g, " ")
    .replace(/(?:T\d\s*)?(\d)번 탱크/, "T$1")
    .replace(/\s+/g, " ")
    .trim() || PARK_NAME;

/** "토요일 ~ 일요일(15:00,19:00)" → "토~일 15:00, 19:00" */
const timeOf = (s = "") =>
  s
    .replace(/요일/g, "")
    .replace(/\s*~\s*/g, "~")
    .replace(/\),\s*/g, ") / ")
    .replace(/\(([^)]*)\)/g, (_, t: string) => ` ${t.replace(/,\s*/g, ", ")}`)
    .trim();

const monthDay = (s = "") => {
  const [, m, d] = s.split(".").map(Number);
  return `${m}월 ${d}일`;
};

/** 상세까지 받은 공연(parts)으로 저장할 행사를 만든다 */
export function toKopisEvent({ sourceId, title, startDate, endDate, parts }: KopisEvent) {
  const [first] = parts;
  const many = parts.length > 1;
  const genre = (first.genrenm ?? "").replace(/\(.*\)/, "").replace("복합", "").trim();
  const line = (label: string, value?: string) => (value ? `${label}: ${value}` : "");
  const details = many
    ? parts
        .map((p) => {
          const name = p.prfnm.split(",").slice(1).join(",").replace(/\(\d{2}\.\d{2}\)/, "").trim();
          const at = p.dtguidance?.match(/\d{2}:\d{2}/)?.[0] ?? "";
          return { order: `${p.prfpdfrom} ${at}`, text: [`${monthDay(p.prfpdfrom)} ${at}`.trim(), name || title, placeOf(p)].join(", ") };
        })
        .sort((a, b) => a.order.localeCompare(b.order))
        .map((p) => p.text)
        .join("\n")
    : [line("출연", first.prfcast), line("공연 시간", first.prfruntime), line("주최", first.entrpsnmH), line("예매처", first.relatenm)].filter(Boolean).join("\n");

  return {
    sourceId,
    sourceUrl: `https://www.kopis.or.kr/por/db/pblprfr/pblprfrView.do?menuId=MNU_00020&mt20Id=${sourceId}`,
    title,
    startDate,
    endDate,
    time: many ? null : optionalText(timeOf(first.dtguidance)),
    place: cut([...new Set(parts.map(placeOf))].sort().join(", "), 50),
    target: optionalText(first.prfage),
    // 회차마다 값이 다를 수 있어 축제는 모두 같을 때만 적는다
    fee: new Set(parts.map((p) => p.pcseguidance)).size === 1 ? optionalText(first.pcseguidance) : null,
    contact: null,
    content: [`${PARK_NAME} ${genre ? `${genre} ` : ""}${many ? "축제" : "공연"}입니다.`, details].filter(Boolean).join("\n\n"),
  };
}
