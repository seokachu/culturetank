import { NextResponse } from "next/server";
import { handle } from "@/server/api";
import { AppError } from "@/server/errors";
import { readLocal, storageMode, writeLocal } from "@/server/services/storage";
import { db } from "@/server/db";
import { getCurrentUser, requireUser } from "@/server/session";
import { attachmentDownloadUrl } from "@/server/services/uploads";

// 로컬 개발 전용 저장소 (R2 presigned URL 대신). R2를 쓰면 404.
function guard() {
  if (storageMode !== "local") throw new AppError("NOT_FOUND", "찾을 수 없어요");
}

export const PUT = handle<{ key: string[] }>(async (req, { key }) => {
  guard();
  const storageKey = key.map(decodeURIComponent).join("/");
  const user = await requireUser();
  const att = await db.attachment.findFirst({ where: { storageKey, uploaderId: user.id } });
  if (!att) throw new AppError("NOT_FOUND", "찾을 수 없어요");
  await writeLocal(storageKey, await req.arrayBuffer());
  return new NextResponse(null, { status: 200 });
});

export const GET = handle<{ key: string[] }>(async (_req, { key }) => {
  guard();
  const storageKey = key.map(decodeURIComponent).join("/");
  // 공개 파일(행사 이미지)만 바로 열람. 비공개 파일은 /api/files/{id} 를 거친다.
  const att = await db.attachment.findFirst({ where: { storageKey } });
  if (!att) throw new AppError("NOT_FOUND", "찾을 수 없어요");
  if (!storageKey.startsWith("public/")) {
    await attachmentDownloadUrl(att.id, await getCurrentUser()); // 권한 없으면 404
  }
  const buf = await readLocal(storageKey);
  return new NextResponse(new Uint8Array(buf), {
    headers: {
      "Content-Type": att.mimeType,
      "Content-Disposition": `${storageKey.startsWith("public/") ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(att.fileName)}`,
      "X-Content-Type-Options": "nosniff",
    },
  });
});
