import "server-only";
import { revokeAppleToken } from "@/server/apple";
import { db } from "@/server/db";
import { AppError } from "@/server/errors";
import type { CurrentUser } from "@/server/session";
import { deviceInput, nicknameInput, notificationSettingsInput } from "@/lib/validation";
import { deleteObject } from "@/server/services/storage";
import { toEventDTO } from "@/server/services/events";

/** API-014 */
export async function listMyFavorites(user: CurrentUser) {
  const rows = await db.eventFavorite.findMany({
    where: { userId: user.id, event: { deletedAt: null } },
    include: { event: { include: { _count: { select: { favorites: true } } } } },
    orderBy: { createdAt: "desc" },
  });
  return rows.map((r) => toEventDTO(r.event));
}

export async function myFavoriteIds(user: CurrentUser) {
  const rows = await db.eventFavorite.findMany({ where: { userId: user.id }, select: { eventId: true } });
  return rows.map((r) => r.eventId);
}

/** API-012 / API-013. 같은 행사를 두 번 등록해도 하나만 (FN-042) */
export async function setFavorite(user: CurrentUser, eventId: number, on: boolean) {
  const event = await db.event.findFirst({ where: { id: eventId, deletedAt: null }, select: { id: true } });
  if (!event) throw new AppError("NOT_FOUND", "행사를 찾을 수 없어요");
  if (on) {
    await db.eventFavorite.upsert({ where: { userId_eventId: { userId: user.id, eventId } }, create: { userId: user.id, eventId }, update: {} });
  } else {
    await db.eventFavorite.deleteMany({ where: { userId: user.id, eventId } });
  }
  return { eventId, favorite: on };
}

/** API-051 */
export function me(user: CurrentUser) {
  return { id: user.id, name: user.name, email: user.email, role: user.role, agreedTerms: !!user.agreedTermsAt };
}

/** API-053 / FN-074 */
export async function updateNickname(user: CurrentUser, raw: unknown) {
  const { name } = nicknameInput.parse(raw);
  await db.user.update({ where: { id: user.id }, data: { name } });
  return { name };
}

/** API-052 */
export async function agreeTerms(user: CurrentUser) {
  await db.user.update({ where: { id: user.id }, data: { agreedTermsAt: new Date() } });
}

/** API-061 / API-062 */
export async function updateNotificationSettings(user: CurrentUser, raw: unknown) {
  const input = notificationSettingsInput.parse(raw);
  const u = await db.user.update({ where: { id: user.id }, data: input, select: { notifyEvent: true, notifyInquiry: true } });
  return u;
}

/** API-060 */
export async function registerDevice(user: CurrentUser, raw: unknown) {
  const { token, platform } = deviceInput.parse(raw);
  await db.deviceToken.upsert({ where: { token }, create: { token, platform, userId: user.id }, update: { userId: user.id, platform, lastSeenAt: new Date() } });
}

/** API-063 */
export async function removeDevice(user: CurrentUser, token: string) {
  await db.deviceToken.deleteMany({ where: { token, userId: user.id } });
}

/** API-050 / FN-072: 마지막 관리자는 탈퇴할 수 없다. 문의 첨부파일은 저장소에서도 지운다 */
export async function deleteAccount(user: CurrentUser) {
  if (user.role === "ADMIN") {
    const admins = await db.user.count({ where: { role: "ADMIN" } });
    if (admins <= 1) throw new AppError("CONFLICT", "마지막 관리자는 탈퇴할 수 없어요");
  }
  const files = await db.attachment.findMany({ where: { OR: [{ inquiry: { userId: user.id } }, { uploaderId: user.id, noticeId: null }] }, select: { storageKey: true } });
  const apple = await db.account.findFirst({ where: { userId: user.id, provider: "apple" }, select: { refresh_token: true } });
  await db.user.delete({ where: { id: user.id } }); // Account·Session·관심·기기·문의는 Cascade
  await Promise.all([...files.map((f) => deleteObject(f.storageKey).catch(() => {})), apple?.refresh_token ? revokeAppleToken(apple.refresh_token) : null]);
}
