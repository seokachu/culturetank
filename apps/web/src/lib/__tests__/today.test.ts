import { describe, expect, it } from "vitest";
import { calendarOf, dayLabel, timeKST, tourToday, weatherName } from "@/lib/today";

describe("오늘의 공원", () => {
  it("한국 시각으로 날짜와 시각을 만든다", () => {
    expect(timeKST(new Date("2026-12-17T15:05:00Z"))).toBe("00:05");
    expect(calendarOf("2026-12-18")).toEqual({ month: "12월", date: 18, weekday: "금요일" });
  });

  it("오늘 남은 투어만 보여 주고, 없으면 다음 투어를 알려 준다", () => {
    expect(tourToday("2026-12-18", "02:00").left).toEqual(["10:00", "15:00"]);
    expect(tourToday("2026-12-18", "10:00").left).toEqual(["15:00"]);
    expect(tourToday("2026-12-18", "15:00")).toEqual({ isTourDay: true, left: [], next: "내일 10:00" });
    // 토요일 저녁 → 일·월요일은 쉬고 화요일
    expect(tourToday("2026-12-19", "18:00").next).toBe("12월 22일 10:00");
    expect(tourToday("2026-12-20", "09:00")).toEqual({ isTourDay: false, left: [], next: "모레 10:00" });
  });

  it("해와 달이 바뀌어도 내일을 안다", () => {
    expect(dayLabel("2027-01-01", "2026-12-31")).toBe("내일");
    expect(dayLabel("2027-01-03", "2026-12-31")).toBe("1월 3일");
  });

  it("날씨 코드를 우리말로 바꾼다", () => {
    expect([0, 3, 48, 55, 61, 81, 75, 86, 95, -1].map(weatherName)).toEqual(["맑음", "흐림", "안개", "이슬비", "비", "비", "눈", "눈", "천둥번개", null]);
  });
});
