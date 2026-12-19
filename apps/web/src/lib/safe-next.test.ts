import { describe, expect, it } from "vitest";
import { safeNext } from "./safe-next";

describe("로그인 뒤 이동 주소 (FN-070)", () => {
  it("우리 사이트 안의 주소는 그대로 둔다", () => {
    for (const p of ["/", "/mypage", "/event/3?tab=1#top", "/search?q=https://a.com"]) expect(safeNext(p)).toBe(p);
  });
  it("바깥으로 나가는 주소는 막는다", () => {
    for (const p of ["https://evil.com", "//evil.com", "/\\evil.com", "/\t/evil.com", "/\n\\evil.com", "/..//evil.com", "/.//evil.com", "javascript:alert(1)", "", undefined, ["/a"]]) {
      expect(safeNext(p)).toBeNull();
    }
  });
});
