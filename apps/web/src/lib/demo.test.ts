import { describe, expect, it } from "vitest";
import { DEMO_EMAIL, demoGetInquiry, demoListInquiries, isDemoEmail } from "./demo";

describe("관리자 체험 (FN-099)", () => {
  it("체험 계정 이메일만 알아본다", () => {
    expect(isDemoEmail(DEMO_EMAIL)).toBe(true);
    expect(isDemoEmail("someone@example.com")).toBe(false);
    expect(isDemoEmail(null)).toBe(false);
  });
  it("예시 문의를 상태·분류로 거른다", () => {
    expect(demoListInquiries().total).toBe(3);
    expect(demoListInquiries({ status: "RECEIVED" }).items.every((q) => q.status === "RECEIVED")).toBe(true);
    expect(demoListInquiries({ status: "RECEIVED", category: "FACILITY" }).items).toEqual([]);
  });
  it("없는 예시 문의는 null", () => {
    expect(demoGetInquiry(1)?.id).toBe(1);
    expect(demoGetInquiry(999)).toBeNull();
  });
});
