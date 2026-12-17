import { describe, expect, it } from "vitest";
import { deviceInput, eventInput, inquiryCreateInput, keywordSchema, nicknameInput } from "@/lib/validation";

describe("inquiryCreateInput (FN-060)", () => {
  const ok = { category: "ETC", title: "문의 제목", content: "열 글자 이상인 문의 내용", agreePrivacy: true };
  it("정상 입력은 통과하고 공백을 자른다", () => {
    const r = inquiryCreateInput.parse({ ...ok, title: "  문의 제목  " });
    expect(r.title).toBe("문의 제목");
    expect(r.attachmentIds).toEqual([]);
  });
  it("개인정보 동의가 없으면 실패", () => {
    expect(inquiryCreateInput.safeParse({ ...ok, agreePrivacy: false }).success).toBe(false);
  });
  it("짧은 내용과 첨부 4개는 실패", () => {
    expect(inquiryCreateInput.safeParse({ ...ok, content: "짧다" }).success).toBe(false);
    expect(inquiryCreateInput.safeParse({ ...ok, attachmentIds: ["a", "b", "c", "d"] }).success).toBe(false);
  });
});

describe("eventInput", () => {
  const base = { title: "행사", startDate: "2026-12-20", endDate: "2026-12-25", place: "T2", content: "본문" };
  it("종료일이 시작일보다 앞이면 endDate 오류", () => {
    const r = eventInput.safeParse({ ...base, endDate: "2026-12-19" });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0].path).toEqual(["endDate"]);
  });
  it("빈 선택 항목은 null", () => {
    expect(eventInput.parse({ ...base, fee: "" }).fee).toBeNull();
  });
});

describe("nicknameInput (FN-074)", () => {
  const ok = (name: string) => nicknameInput.safeParse({ name });
  it("공백을 정리하고 자모를 합친다", () => {
    expect(ok("  탱크   산책 ").data?.name).toBe("탱크 산책");
    expect(ok("탱크".normalize("NFD")).data?.name).toBe("탱크");
  });
  it("길이와 글자 종류", () => {
    expect(ok("탱").success).toBe(false);
    expect(ok("가".repeat(12)).success).toBe(true);
    expect(ok("가".repeat(13)).success).toBe(false);
    expect(ok("a@b.com").success).toBe(false);
    expect(ok("   ").success).toBe(false);
  });
});

describe("기타 스키마", () => {
  it("검색어는 2자 이상", () => {
    expect(keywordSchema.safeParse("공").success).toBe(false);
    expect(keywordSchema.safeParse(" 공연 ").data).toBe("공연");
  });
  it("Expo 푸시 토큰 형식", () => {
    expect(deviceInput.safeParse({ token: "ExponentPushToken[abc]" }).success).toBe(true);
    expect(deviceInput.safeParse({ token: "abc" }).success).toBe(false);
  });
});
