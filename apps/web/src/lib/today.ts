// 메인 "오늘의 공원" 일력에 쓰는 계산 (FN-012)
import { addDays, fromDateString } from "@/lib/dates";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];
// 해설 투어: 화·목·금·토 10:00, 15:00
const TOUR_DAYS = [2, 4, 5, 6];
const TOUR_TIMES = ["10:00", "15:00"];

const weekday = (day: string) => fromDateString(day).getUTCDay();
export const monthDay = (day: string) => `${Number(day.slice(5, 7))}월 ${Number(day.slice(8))}일`;

/** 지금 시각(KST) "HH:MM" */
export const timeKST = (now = new Date()) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Seoul", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(now);

export const calendarOf = (day: string) => ({ month: `${Number(day.slice(5, 7))}월`, date: Number(day.slice(8)), weekday: `${WEEKDAYS[weekday(day)]}요일` });

/** 오늘 기준으로 부르는 날짜: 내일, 모레, 12월 31일 */
export function dayLabel(day: string, today: string) {
  if (day === addDays(today, 1)) return "내일";
  if (day === addDays(today, 2)) return "모레";
  return monthDay(day);
}

/** 오늘 남은 투어 시각과, 없을 때 안내할 다음 투어 */
export function tourToday(today: string, time: string) {
  const isTourDay = TOUR_DAYS.includes(weekday(today));
  const left = isTourDay ? TOUR_TIMES.filter((t) => t > time) : [];
  let next = addDays(today, 1);
  while (!TOUR_DAYS.includes(weekday(next))) next = addDays(next, 1);
  return { isTourDay, left, next: `${dayLabel(next, today)} ${TOUR_TIMES[0]}` };
}

/** 세계기상기구 날씨 코드 → 우리말 */
export function weatherName(code: number) {
  if (code === 0) return "맑음";
  if (code === 1) return "대체로 맑음";
  if (code === 2) return "구름 조금";
  if (code === 3) return "흐림";
  if (code === 45 || code === 48) return "안개";
  if (code >= 51 && code <= 57) return "이슬비";
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return "비";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "눈";
  if (code >= 95) return "천둥번개";
  return null;
}
