import "server-only";
import { AppError } from "@/server/errors";

const WINDOW_MS = 60 * 60_000;
const LIMIT = 10;
const tooMany = () => new AppError("TOO_MANY_REQUESTS", "잠시 후 다시 시도해 주세요");

// 이 서버가 최근 1시간에 받은 요청. 만들었다 지우기를 되풀이하면 DB 행이 남지 않으므로 함께 센다
const hits = new Map<string, number[]>();

/**
 * 회원당 1시간 10회 (API 명세 2장).
 * 서버리스 인스턴스끼리 메모리를 나누지 않으므로, DB에 실제로 만들어진 행 수를 기준으로 막는다.
 */
export async function rateLimit(key: string, countSince: (since: Date) => Promise<number>) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= LIMIT) throw tooMany();
  hits.set(key, [...recent, now]);
  if ((await countSince(new Date(now - WINDOW_MS))) >= LIMIT) throw tooMany();
}
