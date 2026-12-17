import { describe, expect, it } from "vitest";
import { isParkEvent, seoulPoster, toParkEvent } from "@/lib/seoul-events";

const row = {
  CODENAME: "전시/미술",
  TITLE: "[문화비축기지] 여름방학 특별전 [8인8색 브릭아트]",
  DATE: "2024-07-06~2024-09-01",
  STRTDATE: "2024-07-06 00:00:00.0",
  END_DATE: "2024-09-01 00:00:00.0",
  PLACE: "문화비축기지 T1_파빌리온 | T6_옥상마루",
  USE_FEE: "",
  IS_FREE: "무료",
  ORG_LINK: "https://blog.naver.com/culturetank/1",
  HMPG_ADDR: "https://culture.seoul.go.kr/culture/culture/cultureEvent/view.do?cultcode=148075&menuNo=200009",
};

describe("서울시 행사 변환", () => {
  it("우리 공원 행사만 고른다", () => {
    expect(isParkEvent(row)).toBe(true);
    expect(isParkEvent({ TITLE: "뮤지컬", PLACE: "마포아트센터" })).toBe(false);
    expect(isParkEvent({ TITLE: "문화비축기지 이야기 강연", PLACE: "서울도서관" })).toBe(false);
  });

  it("제목·장소·요금을 화면에 맞게 다듬는다", () => {
    expect(toParkEvent(row)).toMatchObject({
      sourceId: "148075",
      title: "여름방학 특별전 [8인8색 브릭아트]",
      startDate: "2024-07-06",
      endDate: "2024-09-01",
      place: "T1 파빌리온, T6 옥상마루",
      fee: "무료",
      sourceUrl: "https://blog.naver.com/culturetank/1",
    });
    expect(toParkEvent({ ...row, PLACE: "문화비축기지" })?.place).toBe("문화비축기지");
    expect(toParkEvent({ ...row, PLACE: "문화비축기지 곳곳" })?.place).toBe("문화비축기지 곳곳");
  });

  it("고유 번호나 날짜가 잘못되면 건너뛴다", () => {
    expect(toParkEvent({ ...row, HMPG_ADDR: "" })).toBeNull();
    expect(toParkEvent({ ...row, STRTDATE: "", DATE: "" })).toBeNull();
    expect(toParkEvent({ ...row, END_DATE: "2024-01-01" })).toBeNull();
  });

  it("http(s)가 아닌 링크와 너무 긴 값을 막는다", () => {
    expect(toParkEvent({ ...row, ORG_LINK: "javascript:alert(1)" })?.sourceUrl).toContain("culture.seoul.go.kr");
    const long = toParkEvent({ ...row, TITLE: "가".repeat(300), PLACE: "나".repeat(300) });
    expect(long?.title.length).toBe(100);
    expect(long?.place.length).toBe(50);
  });

  it("서울시 포스터만 원본 주소로 쓴다", () => {
    const url = "https://culture.seoul.go.kr/cmmn/file/getImage.do?atchFileId=29bf0ff77a48";
    expect(seoulPoster(`${url}&thumb=Y`)).toBe(url);
    expect(seoulPoster("https://example.com/a.jpg")).toBeNull();
    expect(seoulPoster("")).toBeNull();
    expect(toParkEvent({ ...row, MAIN_IMG: `${url}&thumb=Y` })?.imageUrl).toBe(url);
  });
});
