import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/server/db";
import { fromDateString, toDateString } from "@/lib/dates";
import { PARK } from "@/lib/content";
import { weatherName } from "@/lib/today";

/** FN-012: 그날 열리는 행사와, 없을 때 알려 줄 다음 행사 */
export async function getDayEvents(day: string) {
  "use cache";
  cacheTag("events");
  cacheLife("hours");
  const date = fromDateString(day);
  const select = { id: true, title: true, place: true, startDate: true };
  const orderBy = [{ startDate: "desc" as const }, { id: "asc" as const }];
  const [today, next] = await Promise.all([
    // 막 시작한 행사를 먼저 보여 준다
    db.event.findMany({ where: { deletedAt: null, startDate: { lte: date }, endDate: { gte: date } }, orderBy, select }),
    db.event.findFirst({ where: { deletedAt: null, startDate: { gt: date } }, orderBy: [{ startDate: "asc" }, { id: "asc" }], select }),
  ]);
  return { today: today.map(({ id, title, place }) => ({ id, title, place })), next: next && { id: next.id, title: next.title, startDate: toDateString(next.startDate) } };
}

type Forecast = { current?: { temperature_2m?: number; weather_code?: number }; daily?: { time?: string[]; sunset?: string[] } };

// 실패하면 던져서 캐시에 남지 않게 한다
async function fetchWeather(day: string) {
  "use cache";
  cacheLife({ stale: 300, revalidate: 900, expire: 3600 });
  const query = new URLSearchParams({
    latitude: String(PARK.lat),
    longitude: String(PARK.lng),
    current: "temperature_2m,weather_code",
    daily: "sunset",
    timezone: "Asia/Seoul",
    start_date: day,
    end_date: day,
  });
  const res = await fetch(`https://api.open-meteo.com/v1/forecast?${query}`, { signal: AbortSignal.timeout(2500) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const { current, daily } = (await res.json()) as Forecast;
  const name = weatherName(current?.weather_code ?? -1);
  const sunset = daily?.sunset?.[0]?.slice(11, 16);
  if (typeof current?.temperature_2m !== "number" || !name || !sunset) throw new Error("빠진 값이 있음");
  // -0.4 를 "-0"이 아니라 "0"으로
  return { temperature: Math.round(current.temperature_2m) || 0, name, sunset };
}

/** FN-012: 공원의 지금 날씨와 해 지는 시각. 받지 못하면 null (그 줄만 숨긴다) */
export async function getWeather(day: string) {
  try {
    return await fetchWeather(day);
  } catch (e) {
    console.error("날씨 요청 실패", e instanceof Error ? e.message : "unknown");
    return null;
  }
}
