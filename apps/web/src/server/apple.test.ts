import { generateKeyPairSync } from "node:crypto";
import { decodeJwt, decodeProtectedHeader } from "jose";
import { beforeEach, describe, expect, it, vi } from "vitest";

const m = vi.hoisted(() => ({ verified: { sub: "apple-1" } as { sub: string } }));
vi.mock("server-only", () => ({}));
vi.mock("@/server/db", () => ({ db: {} }));
vi.mock("jose", async (original) => ({ ...(await original<typeof import("jose")>()), jwtVerify: async () => ({ payload: m.verified }) }));

import { exchangeAppleCode, revokeAppleToken } from "@/server/apple";

const pem = generateKeyPairSync("ec", { namedCurve: "P-256" }).privateKey.export({ type: "pkcs8", format: "pem" }).toString();
const fetchMock = vi.fn();
const sent = () => fetchMock.mock.calls[0][1].body as URLSearchParams;

describe("Apple 연결 (FN-072)", () => {
  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
    vi.stubEnv("APPLE_KEY_ID", "KEY1234567");
    vi.stubEnv("APPLE_PRIVATE_KEY", pem);
    vi.spyOn(console, "error").mockImplementation(() => {});
    m.verified = { sub: "apple-1" };
  });

  it("로그인 코드를 토큰으로 바꾼다", async () => {
    fetchMock.mockResolvedValue(Response.json({ refresh_token: "r1", id_token: "t" }));
    expect(await exchangeAppleCode("code", "apple-1")).toBe("r1");
    expect(fetchMock.mock.calls[0][0]).toBe("https://appleid.apple.com/auth/token");
    const secret = sent().get("client_secret")!;
    expect(decodeProtectedHeader(secret)).toMatchObject({ alg: "ES256", kid: "KEY1234567" });
    expect(decodeJwt(secret)).toMatchObject({ iss: "W24B6TGPB3", sub: "com.seokachu.culturetank", aud: "https://appleid.apple.com" });
  });

  it("다른 Apple 계정의 코드는 쓰지 않는다", async () => {
    fetchMock.mockResolvedValue(Response.json({ refresh_token: "r1", id_token: "t" }));
    expect(await exchangeAppleCode("code", "apple-2")).toBeNull();
  });

  it("Apple이 거절하거나 코드가 없으면 로그인만 계속한다", async () => {
    fetchMock.mockResolvedValue(new Response("", { status: 400 }));
    expect(await exchangeAppleCode("code", "apple-1")).toBeNull();
    expect(await exchangeAppleCode("", "apple-1")).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("줄바꿈이 \\n 글자로 저장된 키로도 연결을 끊는다", async () => {
    vi.stubEnv("APPLE_PRIVATE_KEY", pem.replace(/\n/g, "\\n"));
    fetchMock.mockResolvedValue(new Response(""));
    await revokeAppleToken("r1");
    expect(fetchMock.mock.calls[0][0]).toBe("https://appleid.apple.com/auth/revoke");
    expect(sent().get("token")).toBe("r1");
  });

  it("키가 없거나 요청이 실패해도 탈퇴를 막지 않는다", async () => {
    fetchMock.mockRejectedValue(new Error("network"));
    await expect(revokeAppleToken("r1")).resolves.toBeUndefined();
    vi.stubEnv("APPLE_KEY_ID", "");
    await expect(revokeAppleToken("r1")).resolves.toBeUndefined();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
