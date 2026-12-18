import { describe, expect, it } from "vitest";
import { isDemoEmail, maskName, maskText, DEMO_EMAIL } from "./demo";

describe("관리자 체험 (FN-099)", () => {
  it("체험 계정 이메일만 알아본다", () => {
    expect(isDemoEmail(DEMO_EMAIL)).toBe(true);
    expect(isDemoEmail("someone@example.com")).toBe(false);
    expect(isDemoEmail(null)).toBe(false);
  });
  it("이름은 첫 글자만 남긴다", () => {
    expect(maskName("박서영")).toBe("박**");
    expect(maskName("seo")).toBe("s**");
  });
  it("글 속 이메일과 전화번호를 가린다", () => {
    expect(maskText("연락은 hong.gil@example.co.kr 로")).toBe("연락은 ***@*** 로");
    expect(maskText("010-1234-5678로 전화")).toBe("010-****-****로 전화");
    expect(maskText("02 376 8420")).toBe("02-****-****");
    expect(maskText("2026년 12월 행사")).toBe("2026년 12월 행사");
  });
});
