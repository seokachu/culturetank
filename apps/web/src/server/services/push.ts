import "server-only";
import { db } from "@/server/db";
import type { PushType } from "@/generated/prisma/client";

// ADR-0009 Expo 푸시 서비스. 토큰이 없으면 아무 것도 보내지 않는다.
const EXPO_PUSH_URL = "https://exp.host/--/api/v2/push/send";

type Payload = { type: PushType; title: string; body: string; url: string; eventId?: number; inquiryId?: number };

export async function sendPush(userId: string, p: Payload) {
  const devices = await db.deviceToken.findMany({ where: { userId }, select: { token: true } });
  if (devices.length === 0) return { sent: 0 };

  const messages = devices.map((d) => ({ to: d.token, title: p.title, body: p.body, sound: "default", data: { url: p.url } }));
  const res = await fetch(EXPO_PUSH_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...(process.env.EXPO_ACCESS_TOKEN && { Authorization: `Bearer ${process.env.EXPO_ACCESS_TOKEN}` }),
    },
    body: JSON.stringify(messages),
  });
  if (!res.ok) throw new Error(`Expo push ${res.status}`);
  const { data } = (await res.json()) as { data: { status: "ok" | "error"; details?: { error?: string } }[] };

  // 기기 없음으로 실패한 토큰은 지운다 (FN-080 처리 흐름 4)
  const dead = data.flatMap((t, i) => (t.status === "error" && t.details?.error === "DeviceNotRegistered" ? [devices[i].token] : []));
  if (dead.length) await db.deviceToken.deleteMany({ where: { token: { in: dead } } });

  await db.pushLog.create({ data: { userId, type: p.type, eventId: p.eventId, inquiryId: p.inquiryId } }).catch(() => {});
  return { sent: data.filter((t) => t.status === "ok").length };
}
