import { describe, expect, it } from "vitest";
import { mimeMatches, sniffMime } from "@/lib/file-type";

const bytes = (...b: number[]) => new Uint8Array([...b, ...Array(12).fill(0)]);

describe("sniffMime / mimeMatches (FN-060)", () => {
  it("파일 앞부분으로 형식을 판별", () => {
    expect(sniffMime(bytes(0xff, 0xd8, 0xff))).toBe("image/jpeg");
    expect(sniffMime(bytes(0x89, 0x50, 0x4e, 0x47))).toBe("image/png");
    expect(sniffMime(bytes(0x25, 0x50, 0x44, 0x46))).toBe("application/pdf");
    expect(sniffMime(bytes(0x00, 0x01))).toBeNull();
  });
  it("확장자만 바꾼 파일은 거부", () => {
    expect(mimeMatches("image/png", sniffMime(bytes(0x25, 0x50, 0x44, 0x46)))).toBe(false);
    expect(mimeMatches("application/pdf", "application/pdf")).toBe(true);
    expect(mimeMatches("application/vnd.openxmlformats-officedocument.wordprocessingml.document", "application/zip")).toBe(true);
  });
});
