import { beforeEach, describe, expect, it, vi } from "vitest";

const m = vi.hoisted(() => ({
  attachment: { findFirst: vi.fn(), findMany: vi.fn(), updateMany: vi.fn(), deleteMany: vi.fn(), count: vi.fn(), create: vi.fn() },
  copyObject: vi.fn(),
  deleteObject: vi.fn(),
  inspectObject: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("@/server/db", () => ({ db: { attachment: m.attachment } }));
vi.mock("@/server/services/storage", async () => ({
  ...(await import("@/lib/file-type")),
  copyObject: m.copyObject,
  deleteObject: m.deleteObject,
  inspectObject: m.inspectObject,
  createUploadUrl: async (k: string) => k,
  createDownloadUrl: async (k: string) => k,
}));

import type { CurrentUser } from "@/server/session";
import { claimAttachments, completeUpload, startUpload } from "@/server/services/uploads";

const user = { id: "u1", role: "USER" } as CurrentUser;
const pending = { id: "a1", storageKey: "pending/private/inquiry/x.pdf", fileName: "a.pdf", mimeType: "application/pdf", size: 4 };
const pdf = { size: 4, head: new Uint8Array([0x25, 0x50, 0x44, 0x46]) };

describe("첨부파일 검사 (API-041, API-046)", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    m.deleteObject.mockResolvedValue(undefined);
    m.attachment.findFirst.mockResolvedValue(pending);
    m.attachment.updateMany.mockResolvedValue({ count: 1 });
  });

  it("통과하면 업로드 주소가 닿지 않는 새 위치로 옮긴다", async () => {
    m.inspectObject.mockResolvedValue(pdf);
    await completeUpload(user, "a1");
    const key = m.attachment.updateMany.mock.calls[0][0].data.storageKey;
    expect(key).toMatch(/^private\/inquiry\/[\w-]+\.pdf$/);
    expect(m.inspectObject).toHaveBeenLastCalledWith(key); // 원본이 아니라 사본을 검사
    expect(m.deleteObject).toHaveBeenCalledWith(pending.storageKey);
  });
  it("내용이 형식과 다르면 원본·사본을 지우고 415", async () => {
    m.inspectObject.mockResolvedValue({ size: 4, head: new Uint8Array([0x4d, 0x5a, 0, 0]) });
    await expect(completeUpload(user, "a1")).rejects.toMatchObject({ code: "UNSUPPORTED_MEDIA_TYPE" });
    expect(m.deleteObject).toHaveBeenCalledTimes(2);
    expect(m.attachment.updateMany).not.toHaveBeenCalled();
  });
  it("검사하지 않은 파일은 연결할 수 없다", async () => {
    m.attachment.findMany.mockResolvedValue([]);
    await expect(claimAttachments("u1", ["a1"])).rejects.toMatchObject({ code: "VALIDATION_ERROR" });
    expect(m.attachment.findMany.mock.calls[0][0].where.NOT).toEqual({ storageKey: { startsWith: "pending/" } });
  });
  it("DB에 1시간 안에 올린 파일이 10개면 429", async () => {
    m.attachment.count.mockResolvedValue(10);
    const input = { fileName: "a.pdf", mimeType: "application/pdf", size: 4, purpose: "INQUIRY" };
    await expect(startUpload(user, input)).rejects.toMatchObject({ code: "TOO_MANY_REQUESTS" });
    expect(m.attachment.create).not.toHaveBeenCalled();
  });
});
