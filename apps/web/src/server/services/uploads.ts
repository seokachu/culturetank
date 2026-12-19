import "server-only";
import { randomUUID } from "node:crypto";
import { db } from "@/server/db";
import { AppError } from "@/server/errors";
import type { CurrentUser } from "@/server/session";
import { copyObject, createDownloadUrl, createUploadUrl, deleteObject, inspectObject, mimeMatches, sniffMime } from "@/server/services/storage";
import { uploadInput, uploadPurposes } from "@/lib/validation";
import { rateLimit } from "@/server/rate-limit";

/** 검사 전 파일이 놓이는 곳. 업로드 주소는 여기에만 쓸 수 있고, 검사를 통과한 사본만 문의·공지에 붙일 수 있다 */
const PENDING = "pending/";

/** API-041: 형식·용량 확인 → Attachment 행 생성 → 업로드 주소 발급 */
export async function startUpload(user: CurrentUser, raw: unknown) {
  const input = uploadInput.parse(raw);
  const rule = uploadPurposes[input.purpose];
  if (rule.admin && user.role !== "ADMIN") throw new AppError("FORBIDDEN", "관리자만 올릴 수 있어요");
  if (!(rule.mime as readonly string[]).includes(input.mimeType)) throw new AppError("UNSUPPORTED_MEDIA_TYPE", "올릴 수 없는 파일 형식이에요", "files");
  if (input.size > rule.maxSize) throw new AppError("PAYLOAD_TOO_LARGE", `${rule.maxSize / 1024 / 1024}MB까지 올릴 수 있어요`, "files");
  await rateLimit(`upload:${user.id}`, (since) => db.attachment.count({ where: { uploaderId: user.id, createdAt: { gte: since } } }));

  const ext = input.fileName.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
  const prefix = input.purpose === "EVENT_IMAGE" ? "public/events" : `private/${input.purpose.toLowerCase()}`;
  const storageKey = `${PENDING}${prefix}/${randomUUID()}.${ext}`;

  const att = await db.attachment.create({
    data: { uploaderId: user.id, storageKey, fileName: input.fileName, mimeType: input.mimeType, size: input.size },
  });
  return { attachmentId: att.id, uploadUrl: await createUploadUrl(storageKey, input.mimeType, input.size), expiresAt: new Date(Date.now() + 10 * 60_000).toISOString() };
}

/**
 * API-046: 실제 크기와 형식 서명 확인. 다르면 지우고 415
 * 업로드 주소는 몇 분 동안 다시 쓸 수 있으므로, 먼저 새 위치로 복사한 뒤 그 사본을 검사한다(검사 뒤 바꿔치기 방지).
 */
export async function completeUpload(user: CurrentUser, id: string) {
  const att = await db.attachment.findFirst({ where: { id, uploaderId: user.id } });
  if (!att) throw new AppError("NOT_FOUND", "파일을 찾을 수 없어요");
  if (!att.storageKey.startsWith(PENDING)) return completed(att, att.storageKey); // 이미 검사한 파일

  if (!(await inspectObject(att.storageKey))) throw new AppError("VALIDATION_ERROR", "파일 업로드가 끝나지 않았어요", "files");
  const [, folder, ext] = /^pending\/(.+)\/[^/]+\.([a-z0-9]+)$/.exec(att.storageKey)!;
  const key = `${folder}/${randomUUID()}.${ext}`;
  await copyObject(att.storageKey, key, att.mimeType);
  const obj = await inspectObject(key);
  if (!obj || obj.size !== att.size || !mimeMatches(att.mimeType, sniffMime(obj.head))) {
    await Promise.all([deleteObject(key), deleteObject(att.storageKey)]);
    await db.attachment.deleteMany({ where: { id, storageKey: att.storageKey } });
    throw new AppError("UNSUPPORTED_MEDIA_TYPE", "파일 내용이 형식과 맞지 않아요", "files");
  }
  const moved = await db.attachment.updateMany({ where: { id, storageKey: att.storageKey }, data: { storageKey: key } });
  if (moved.count === 0) {
    // 같은 요청이 동시에 와서 다른 쪽이 먼저 끝냈거나, 그사이 파일을 지웠다
    await deleteObject(key);
    throw new AppError("CONFLICT", "파일을 다시 올려 주세요", "files");
  }
  await deleteObject(att.storageKey).catch(() => {});
  return completed(att, key);
}

async function completed(att: { id: string; fileName: string; size: number }, key: string) {
  const url = key.startsWith("public/") ? await createDownloadUrl(key, att.fileName) : undefined;
  return { attachmentId: att.id, fileName: att.fileName, size: att.size, url };
}

/** API-047: 아직 어디에도 연결하지 않은 내 파일 삭제 */
export async function deleteUpload(user: CurrentUser, id: string) {
  const att = await db.attachment.findFirst({ where: { id, uploaderId: user.id, noticeId: null, inquiryId: null } });
  if (!att) throw new AppError("NOT_FOUND", "파일을 찾을 수 없어요");
  await deleteObject(att.storageKey);
  await db.attachment.delete({ where: { id } });
}

/** 첨부파일 다운로드 권한: 공지 첨부는 누구나, 문의 첨부는 작성자·관리자 */
export async function attachmentDownloadUrl(id: string, user: CurrentUser | null) {
  const att = await db.attachment.findUnique({ where: { id }, include: { inquiry: { select: { userId: true } }, notice: { select: { deletedAt: true } } } });
  if (!att) throw new AppError("NOT_FOUND", "파일을 찾을 수 없어요");
  const allowed =
    (att.notice && !att.notice.deletedAt) ||
    (att.inquiry && user && (att.inquiry.userId === user.id || user.role === "ADMIN")) ||
    (!att.notice && !att.inquiry && user && att.uploaderId === user.id);
  if (!allowed) throw new AppError("NOT_FOUND", "파일을 찾을 수 없어요");
  return createDownloadUrl(att.storageKey, att.fileName);
}

/** 내가 올렸고, 검사를 통과했고(API-046), 아직 연결되지 않은 파일만 연결 대상으로 인정 */
export async function claimAttachments(userId: string, ids: string[]) {
  if (ids.length === 0) return [];
  const rows = await db.attachment.findMany({ where: { id: { in: ids }, uploaderId: userId, noticeId: null, inquiryId: null, NOT: { storageKey: { startsWith: PENDING } } }, select: { id: true } });
  if (rows.length !== ids.length) throw new AppError("VALIDATION_ERROR", "첨부파일을 다시 올려 주세요", "files");
  return rows.map((r) => r.id);
}

/** API-901: 24시간 지난 미연결 파일 삭제 */
export async function cleanupOrphanUploads() {
  const old = await db.attachment.findMany({
    where: { noticeId: null, inquiryId: null, createdAt: { lt: new Date(Date.now() - 24 * 60 * 60_000) }, NOT: { storageKey: { startsWith: "public/events" } } },
  });
  for (const a of old) {
    await deleteObject(a.storageKey).catch(() => {});
    await db.attachment.delete({ where: { id: a.id } });
  }
  return { deleted: old.length };
}
