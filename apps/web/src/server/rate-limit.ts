import "server-only";
import { AppError } from "@/server/errors";

// 간단한 메모리 요청 제한 (API 명세 2장: 문의·업로드 회원당 1시간 10회).
// 서버리스 인스턴스마다 따로 세므로 운영에서는 DB나 KV 기반으로 바꾼다.
const hits = new Map<string, number[]>();

export function rateLimit(key: string, limit: number, windowSec: number) {
  const now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowSec * 1000);
  if (list.length >= limit) {
    const err = new AppError("TOO_MANY_REQUESTS", "잠시 후 다시 시도해 주세요");
    throw err;
  }
  list.push(now);
  hits.set(key, list);
}
