import { describe, expect, it } from "vitest";
import { groupKopis, parseKopis, toKopisEvent } from "@/lib/kopis-events";
import { isSameEvent } from "@/lib/seoul-events";

const db = (id: number, name: string, from: string, to: string, more = "", place = "문화비축기지") =>
  `<db><mt20id>PF${id}</mt20id><prfnm>${name}</prfnm><prfpdfrom>${from}</prfpdfrom><prfpdto>${to}</prfpdto><fcltynm>${place}</fcltynm><genrenm>무용(서양/한국무용)</genrenm>${more}</db>`;

describe("공연예술통합전산망 공연", () => {
  it("공연 하나를 행사로 바꾼다", () => {
    const more =
      "<prfcast> </prfcast><prfage>만 15세 이상</prfage><pcseguidance>스탠딩  39,000원</pcseguidance><dtguidance>토요일 ~ 일요일(15:00,19:00), 월요일(20:00)</dtguidance><relates><relate><relatenm>멜론티켓</relatenm><relateurl>https://a.b</relateurl></relate><relate><relatenm>예스24</relatenm></relate></relates>";
    const [e] = groupKopis(parseKopis(`<dbs>${db(5, "A &amp; B, C", "2026.12.31", "2027.01.01", more, "문화비축기지 (T1 1번 탱크 파빌리온)")}</dbs>`));
    expect(toKopisEvent(e)).toMatchObject({
      sourceId: "PF5",
      title: "A & B, C",
      startDate: "2026-12-31",
      endDate: "2027-01-01",
      time: "토~일 15:00, 19:00 / 월 20:00",
      place: "T1 파빌리온",
      target: "만 15세 이상",
      fee: "스탠딩 39,000원",
      content: "문화비축기지 무용 공연입니다.\n\n예매처: 멜론티켓, 예스24",
    });
  });

  it("회차마다 따로 등록된 축제는 하나로 묶고, 해가 다르면 나눈다", () => {
    const xml = [
      db(9, "제9회 춤 축제, 2부 (07.01)", "2026.07.01", "2026.07.01", "<dtguidance>수요일(20:30)</dtguidance>"),
      db(7, "제9회 춤축제, 폐막", "2026.07.03", "2026.07.03"),
      db(8, "제9회 춤 축제, 1부", "2026.07.01", "2026.07.01", "<dtguidance>수요일(19:30)</dtguidance>"),
      db(30, "제9회 춤축제, 앙코르", "2027.07.03", "2027.07.03"),
      db(31, "다른 곳 공연", "2026.07.01", "2026.07.01", "", "마포아트센터"),
    ].join("");
    const list = groupKopis(parseKopis(xml));
    expect(list.map((e) => [e.sourceId, e.title, e.startDate, e.endDate])).toEqual([
      ["PF7", "제9회 춤축제", "2026-07-01", "2026-07-03"],
      ["PF30", "제9회 춤축제, 앙코르", "2027-07-03", "2027-07-03"],
    ]);
    expect(toKopisEvent(list[0]).content).toContain("7월 1일 19:30, 1부, 문화비축기지\n7월 1일 20:30, 2부, 문화비축기지\n7월 3일, 폐막");
  });

  it("기간이 같고 제목이 겹치면 같은 행사로 본다", () => {
    const a = { title: "옥토버페스트 서울 2026", startDate: "2026-09-12", endDate: "2026-09-21" };
    expect(isSameEvent(a, { ...a, title: "옥토버페스트" })).toBe(true);
    expect(isSameEvent(a, { ...a, title: "옥토버페스트", endDate: "2026-09-20" })).toBe(false);
    expect(isSameEvent(a, { ...a, title: "다른 공연" })).toBe(false);
  });
});
