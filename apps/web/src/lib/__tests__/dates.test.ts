import { describe, expect, it } from "vitest";
import { addDays, eventStatus, formatPeriod, isNew, todayKST } from "@/lib/dates";

describe("todayKST", () => {
  it("UTC 15시 이후는 한국 날짜로 다음 날", () => {
    expect(todayKST(new Date("2026-12-14T14:59:59Z"))).toBe("2026-12-14");
    expect(todayKST(new Date("2026-12-14T15:00:00Z"))).toBe("2026-12-15");
  });
});

describe("eventStatus (FN-040)", () => {
  it("기간 전·중·후", () => {
    expect(eventStatus("2026-12-20", "2026-12-25", "2026-12-19")).toBe("upcoming");
    expect(eventStatus("2026-12-20", "2026-12-25", "2026-12-20")).toBe("ongoing");
    expect(eventStatus("2026-12-20", "2026-12-25", "2026-12-25")).toBe("ongoing");
    expect(eventStatus("2026-12-20", "2026-12-25", "2026-12-26")).toBe("ended");
  });
});

describe("addDays / formatPeriod / isNew", () => {
  it("월·연 경계를 넘는다", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });
  it("기간 표시", () => {
    expect(formatPeriod("2026-12-12", "2026-12-27")).toBe("2026.12.12 ~ 12.27");
    expect(formatPeriod("2026-12-12", "2026-12-12")).toBe("2026.12.12");
    expect(formatPeriod("2026-11-01", "2027-03-31")).toBe("2026.11.01 ~ 2027.03.31");
  });
  it("3일 이내만 새 글 (FN-030)", () => {
    expect(isNew("2026-12-12", "2026-12-15")).toBe(true);
    expect(isNew("2026-12-11", "2026-12-15")).toBe(false);
  });
});
