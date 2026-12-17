// 날짜 규칙 (API 명세 2장): 날짜만 있는 값은 YYYY-MM-DD(KST)

const KST = "Asia/Seoul";

/** 오늘 날짜(KST) "YYYY-MM-DD" */
export function todayKST(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: KST, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

/** DB의 @db.Date 값(UTC 자정)을 "YYYY-MM-DD"로 */
export function toDateString(d: Date) {
  return d.toISOString().slice(0, 10);
}

/** "YYYY-MM-DD" → @db.Date 에 넣을 Date */
export function fromDateString(s: string) {
  return new Date(`${s}T00:00:00.000Z`);
}

/** 시각(작성일 등)을 KST 날짜 "YYYY-MM-DD"로 */
export function toKSTDate(d: Date) {
  return todayKST(d);
}

export function addDays(date: string, days: number) {
  const d = fromDateString(date);
  d.setUTCDate(d.getUTCDate() + days);
  return toDateString(d);
}

export type EventStatus = "ongoing" | "upcoming" | "ended";

/** FN-040: 상태는 저장하지 않고 오늘(KST)과 기간으로 계산 */
export function eventStatus(startDate: string, endDate: string, today = todayKST()): EventStatus {
  if (today < startDate) return "upcoming";
  if (today > endDate) return "ended";
  return "ongoing";
}

export const dotDate = (s: string) => s.replaceAll("-", ".");

/** "2027.01.10 ~ 01.11", 해를 넘기면 "2026.11.01 ~ 2027.03.31" */
export function formatPeriod(start: string, end: string) {
  if (start === end) return dotDate(start);
  return `${dotDate(start)} ~ ${dotDate(start.slice(0, 4) === end.slice(0, 4) ? end.slice(5) : end)}`;
}

/** FN-030: 3일 이내 새 글 */
export function isNew(date: string, today = todayKST()) {
  return (fromDateString(today).getTime() - fromDateString(date).getTime()) / 86_400_000 <= 3;
}
