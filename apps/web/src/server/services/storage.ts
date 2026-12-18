import "server-only";
import { copyFile, mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * 파일 저장소 (ADR-0006)
 * - R2 환경 변수가 있으면 Cloudflare R2 (S3 호환 presigned URL)
 * - 없으면 로컬 개발용: 프로젝트의 .uploads/ 폴더 + /api/uploads/local/{key} 로 PUT·GET
 */
export const storageMode = process.env.R2_ACCOUNT_ID ? "r2" : "local";

const LOCAL_DIR = path.join(process.cwd(), ".uploads");

export type Bucket = "public" | "private";

export async function createUploadUrl(key: string, mimeType: string, size: number): Promise<string> {
  if (storageMode === "r2") {
    const { r2PresignPut } = await import("@/server/services/r2");
    return r2PresignPut(key, mimeType, size);
  }
  return `/api/uploads/local/${encodeURIComponent(key)}`;
}

export async function createDownloadUrl(key: string, fileName: string): Promise<string> {
  if (storageMode === "r2") {
    const { r2PresignGet, r2PublicUrl } = await import("@/server/services/r2");
    return key.startsWith("public/") ? r2PublicUrl(key) : r2PresignGet(key, fileName);
  }
  return `/api/uploads/local/${encodeURIComponent(key)}`;
}

/** 저장된 실제 크기와 앞 16바이트 (형식 서명 확인용, API-046) */
export async function inspectObject(key: string): Promise<{ size: number; head: Uint8Array } | null> {
  if (storageMode === "r2") {
    const { r2Inspect } = await import("@/server/services/r2");
    return r2Inspect(key);
  }
  try {
    const file = localPath(key);
    const [s, buf] = await Promise.all([stat(file), readFile(file)]);
    return { size: s.size, head: buf.subarray(0, 16) };
  } catch {
    return null;
  }
}

/** 검사를 마친 파일을 새 위치로 복사한다 (API-046) */
export async function copyObject(from: string, to: string, mimeType: string) {
  if (storageMode === "r2") {
    const { r2Copy } = await import("@/server/services/r2");
    return r2Copy(from, to, mimeType);
  }
  await mkdir(path.dirname(localPath(to)), { recursive: true });
  await copyFile(localPath(from), localPath(to));
}

export async function deleteObject(key: string) {
  if (storageMode === "r2") {
    const { r2Delete } = await import("@/server/services/r2");
    return r2Delete(key);
  }
  await rm(localPath(key), { force: true });
}

// ---- 로컬 전용 ----
export function localPath(key: string) {
  const p = path.join(LOCAL_DIR, key);
  if (!p.startsWith(LOCAL_DIR + path.sep)) throw new Error("잘못된 경로");
  return p;
}

export async function writeLocal(key: string, data: ArrayBuffer) {
  const file = localPath(key);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, Buffer.from(data));
}

export async function readLocal(key: string) {
  return readFile(localPath(key));
}

export { mimeMatches, sniffMime } from "@/lib/file-type";
