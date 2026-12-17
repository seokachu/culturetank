import { describe, expect, it } from "vitest";
import { posterColors, posterScene, posterTitleSize } from "@/lib/poster";

describe("자동 포스터", () => {
  it("장소 이름에서 처음 나오는 공간을 고른다", () => {
    expect(posterScene("T2 실내공연장")).toBe("T2");
    expect(posterScene("문화마당, T2")).toBe("T0");
    expect(posterScene("T4, T5")).toBe("T4");
    expect(posterScene("문화비축기지 곳곳")).toBe("park");
  });

  it("같은 행사는 늘 같은 색이고, 긴 제목은 글자를 줄인다", () => {
    expect(posterColors(7)).toBe(posterColors(7));
    expect(posterTitleSize("SRFF 2026")).toBeGreaterThan(posterTitleSize("2000 TAPE LIVE @ OIL TANK CULTURE PARK T2"));
  });
});
