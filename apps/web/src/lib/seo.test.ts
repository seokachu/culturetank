import { describe, expect, it } from "vitest";
import { breadcrumbJsonLd, eventJsonLd, pageMetadata, summarize } from "./seo";

describe("검색 정보", () => {
  it("설명은 줄바꿈을 없애고 길이를 맞춘다", () => {
    expect(summarize("가\n\n나  다")).toBe("가 나 다");
    expect(summarize("가".repeat(200))).toHaveLength(120);
  });
  it("화면마다 주소·공유 이미지를 모두 채운다", () => {
    const m = pageMetadata({ title: "오시는길", description: "설명", path: "/directions" });
    expect(m.alternates?.canonical).toBe("/directions");
    expect(m.openGraph).toMatchObject({ title: "오시는길 | 문화비축기지", url: "/directions", images: [{ url: "/og.jpg" }] });
  });
  it("행사 구조화 데이터: 무료일 때만 무료로 표시하고 장소 이름을 겹치지 않는다", () => {
    const e = { id: 1, title: "행사", summary: "소개", startDate: "2026-12-19", endDate: "2026-12-20", place: "문화비축기지 T2 공연장", fee: "무료", image: "/images/a.jpg" };
    expect(eventJsonLd(e)).toMatchObject({ isAccessibleForFree: true, location: { name: "문화비축기지 T2 공연장" } });
    expect(eventJsonLd({ ...e, fee: "10,000원" })).not.toHaveProperty("isAccessibleForFree");
  });
  it("이동 경로는 전체 주소로 적는다", () => {
    expect(breadcrumbJsonLd([{ name: "행사소식", path: "/event" }]).itemListElement[0].item).toMatch(/^https?:\/\/.+\/event$/);
  });
});
