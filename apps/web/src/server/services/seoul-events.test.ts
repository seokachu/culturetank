import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const event = vi.hoisted(() => ({ findMany: vi.fn(), createMany: vi.fn(), updateMany: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidateTag: vi.fn() }));
vi.mock("@/server/db", () => ({ db: { event } }));

import { syncSeoulEvents } from "@/server/services/seoul-events";

const row = (n: number, place = "문화비축기지") => ({
  TITLE: `행사 ${n}`,
  PLACE: place,
  STRTDATE: "2027-01-01 00:00:00.0",
  END_DATE: "2027-01-02 00:00:00.0",
  HMPG_ADDR: `https://culture.seoul.go.kr/view.do?cultcode=${n}`,
});

describe("서울시 행사 가져오기", () => {
  const urls: string[] = [];
  beforeEach(() => {
    urls.length = 0;
    vi.stubEnv("SEOUL_OPEN_API_KEY", "real-key");
    vi.spyOn(console, "error").mockImplementation(() => {});
    event.findMany.mockResolvedValue([]);
    event.createMany.mockReset().mockResolvedValue({ count: 1 });
    event.updateMany.mockReset().mockResolvedValue({ count: 1 });
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });
  const respond = (fn: (url: string) => string) =>
    vi.stubGlobal("fetch", async (url: string) => {
      urls.push(url);
      return new Response(fn(url));
    });

  it("1000건씩 끝까지 받아 우리 공원 행사만 저장한다", async () => {
    respond((url) => {
      const from = Number(url.split("/").at(-3));
      return JSON.stringify({ culturalEventInfo: { list_total_count: 2500, row: [row(from), row(from + 1, "마포아트센터")] } });
    });
    const r = await syncSeoulEvents();
    expect(urls.map((u) => u.split("/").slice(-3, -1).join("~"))).toEqual(["1~1000", "1001~2000", "2001~3000"]);
    expect(r).toMatchObject({ found: 3, created: 3, updated: 0, limited: false });
  });

  it("관리자가 고치거나 지운 행사는 덮어쓰지 않는다", async () => {
    respond(() => JSON.stringify({ culturalEventInfo: { list_total_count: 3, row: [row(1), row(2), row(3)] } }));
    const old = { title: "예전 제목", isEdited: false, deletedAt: null };
    event.findMany.mockResolvedValue([
      { ...old, id: 11, sourceId: "1", isEdited: true },
      { ...old, id: 12, sourceId: "2", deletedAt: new Date() },
      { ...old, id: 13, sourceId: "3" },
    ]);
    const r = await syncSeoulEvents();
    expect(r).toMatchObject({ created: 0, updated: 1, kept: 2 });
    expect(event.updateMany).toHaveBeenCalledTimes(1);
    expect(event.updateMany.mock.calls[0][0].where.id).toBe(13);
  });

  it("인증키가 틀리면 저장하지 않고 이유를 알린다", async () => {
    respond(() => "<RESULT><CODE>INFO-100</CODE><MESSAGE>인증키가 유효하지 않습니다.</MESSAGE></RESULT>");
    await expect(syncSeoulEvents()).rejects.toThrow("서울시 인증키가 올바르지 않아요");
    expect(event.createMany).not.toHaveBeenCalled();
  });
});
