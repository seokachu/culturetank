import "server-only";
import { randomUUID } from "node:crypto";
import { db } from "@/server/db";
import { AppError } from "@/server/errors";
import type { CurrentUser } from "@/server/session";
import { createDownloadUrl, createUploadUrl, deleteObject, inspectObject, mimeMatches, sniffMime } from "@/server/services/storage";
import { uploadInput, uploadPurposes } from "@/lib/validation";
import { rateLimit } from "@/server/rate-limit";

/** API-041: 형식·용량 확인 → Attachment 행 생성 → 업로드 주소 발급 */
export async function startUpload(user: CurrentUser, raw: unknown) {
  const input = uploadInput.parse(raw);
  const rule = uploadPurposes[input.purpose];
  if (rule.admin && user.role !== "ADMIN") throw new AppError("FORBIDDEN", "관리자만 올릴 수 있어요");
  if (!(rule.mime as readonly string[]).includes(input.mimeType)) throw new AppError("UNSUPPORTED_MEDIA_TYPE", "올릴 수 없는 파일 형식이에요", "files");
  if (input.size > rule.maxSize) throw new AppError("PAYLOAD_TOO_LARGE", `${rule.maxSize / 1024 / 1024}MB까지 올릴 수 있어요`, "files");
  rateLimit(`upload:${user.id}`, 10, 60 * 60);

  const ext = input.fileName.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
  const prefix = input.purpose === "EVENT_IMAGE" ? "public/events" : `private/${input.purpose.toLowerCase()}`;
  const storageKey = `${prefix}/${randomUUID()}.${ext}`;

  const att = await db.attachment.create({
    data: { uploaderId: user.id, storageKey, fileName: input.fileName, mimeType: input.mimeType, size: input.size },
  });
  return { attachmentId: att.id, uploadUrl: await createUploadUrl(storageKey, input.mimeType), expiresAt: new Date(Date.now() + 10 * 60_000).toISOString() };
}

/** API-046: 실제 크기와 형식 서명 확인. 다르면 지우고 415 */
export async function completeUpload(user: CurrentUser, id: string) {
  const att = await db.attachment.findFirst({ where: { id, uploaderId: user.id } });
  if (!att) throw new AppError("NOT_FOUND", "파일을 찾을 수 없어요");
  const obj = await inspectObject(att.storageKey);
  if (!obj) throw new AppError("VALIDATION_ERROR", "파일 업로드가 끝나지 않았어요", "files");
  if (obj.size !== att.size || !mimeMatches(att.mimeType, sniffMime(obj.head))) {
    await deleteObject(att.storageKey);
    await db.attachment.delete({ where: { id } });
    throw new AppError("UNSUPPORTED_MEDIA_TYPE", "파일 내용이 형식과 맞지 않아요", "files");
  }
  const publicUrl = att.storageKey.startsWith("public/") ? await createDownloadUrl(att.storageKey, att.fileName) : undefined;
  return { attachmentId: att.id, fileName: att.fileName, size: att.size, url: publicUrl };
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

/** 내가 올렸고 아직 연결되지 않은 파일만 연결 대상으로 인정 */
export async function claimAttachments(userId: string, ids: string[]) {
  if (ids.length === 0) return [];
  const rows = await db.attachment.findMany({ where: { id: { in: ids }, uploaderId: userId, noticeId: null, inquiryId: null }, select: { id: true } });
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
