import "server-only";
import type { NextRequest } from "next/server";
import { AppError } from "@/server/errors";

/** 예약 작업 호출 확인: Vercel Cron 은 Authorization: Bearer $CRON_SECRET 을 보낸다 */
export function requireCron(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) throw new AppError("UNAUTHORIZED", "인증 실패");
}
