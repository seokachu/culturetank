import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const event = vi.hoisted(() => ({ findMany: vi.fn(), createMany: vi.fn(), updateMany: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidateTag: vi.fn() }));
vi.mock("@/server/db", () => ({ db: { event, notice: { findMany: async () => [] } } }));

import { syncEvents } from "@/server/services/sync-events";

const pf = (id: number, name: string, day = "2099.01.01") =>
  `<db><mt20id>PF${id}</mt20id><prfnm>${name}</prfnm><prfpdfrom>${day}</prfpdfrom><prfpdto>${day}</prfpdto><fcltynm>문화비축기지</fcltynm></db>`;
const list = `<dbs>${pf(1, "새 공연")}${pf(2, "이미 등록한 공연")}${pf(3, "끝난 공연", "2026.01.01")}</dbs>`;
const badKey = "<dbs><db><returncode>02</returncode></db></dbs>";

describe("행사 한꺼번에 가져오기", () => {
  const urls: string[] = [];
  beforeEach(() => {
    urls.length = 0;
    vi.stubEnv("SEOUL_OPEN_API_KEY", "real-key");
    vi.stubEnv("KOPIS_API_KEY", "kopis-key");
    vi.spyOn(console, "error").mockImplementation(() => {});
    event.findMany.mockResolvedValue([]);
    event.createMany.mockReset().mockResolvedValue({ count: 1 });
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });
  const respond = (seoul: string, kopis: string, park = 200) =>
    vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
      urls.push(url);
      if (url.includes("parks.seoul")) return new Response(init?.method === "POST" ? `{"commonList":[]}` : `"_csrf" : "t"`, { status: park });
      return new Response(url.includes("kopis") ? kopis : seoul);
    });
  const empty = "<RESULT><CODE>INFO-200</CODE></RESULT>";

  it("직접 등록한 같은 공연은 넣지 않고, 끝난 공연은 상세를 다시 받지 않는다", async () => {
    respond(empty, list);
    const base = { isEdited: false, deletedAt: null };
    event.findMany.mockImplementation(async ({ where }) =>
      where.OR?.[0].sourceId.in.length
        ? [
            { ...base, id: 1, sourceId: null, title: "이미 등록한 공연!", startDate: new Date("2099-01-01"), endDate: new Date("2099-01-01") },
            { ...base, id: 2, sourceId: "PF3", title: "끝난 공연", startDate: new Date("2026-01-01"), endDate: new Date("2026-01-01") },
          ]
        : [],
    );
    expect(await syncEvents()).toMatchObject({ found: 3, created: 1, kept: 2, failed: [] });
    expect(event.createMany.mock.calls[0][0].data[0]).toMatchObject({ sourceId: "PF1" });
    // 공연예술통합전산망 포스터는 이용 조건을 확인하지 못해 가져오지 않는다
    expect(event.createMany.mock.calls[0][0].data[0].imageUrl).toBeUndefined();
    expect(urls.filter((u) => /pblprfr\/PF/.test(u))).toHaveLength(1);
  });

  it("한 곳이 실패해도 다른 곳은 저장하고, 모두 실패하면 오류를 낸다", async () => {
    respond("<RESULT><CODE>INFO-100</CODE></RESULT>", list);
    expect(await syncEvents()).toMatchObject({ created: 3, failed: ["서울시 행사"] });
    respond("<RESULT><CODE>INFO-100</CODE></RESULT>", badKey, 500);
    await expect(syncEvents()).rejects.toThrow("서울시 인증키가 올바르지 않아요");
  });

  it("KOPIS 인증키가 없으면 공연은 건너뛴다", async () => {
    vi.stubEnv("KOPIS_API_KEY", "");
    respond(empty, list);
    expect(await syncEvents()).toMatchObject({ found: 0, failed: [] });
    expect(urls.some((u) => u.includes("kopis"))).toBe(false);
  });
});
