import "server-only";
import { createRemoteJWKSet, importPKCS8, jwtVerify, SignJWT } from "jose";
import { db } from "@/server/db";

// 앱의 Apple 로그인 (FN-070). iOS가 준 신분 토큰을 Apple 공개키로 확인하고 회원을 찾거나 만든다.
// 웹에서는 Apple 로그인을 쓰지 않아 Services ID가 필요 없다. 비밀 키는 탈퇴할 때 Apple 연결을 끊는 데만 쓴다 (FN-072).
const APPLE_ISSUER = "https://appleid.apple.com";
const appleKeys = createRemoteJWKSet(new URL(`${APPLE_ISSUER}/auth/keys`));
export const APPLE_BUNDLE_ID = process.env.APPLE_BUNDLE_ID ?? "com.seokachu.culturetank";

export type AppleIdentity = { sub: string; email: string | null };

/** 신분 토큰 확인. 우리 앱에 발급된 것이 아니거나 만료되면 null */
export async function verifyAppleToken(token: string): Promise<AppleIdentity | null> {
  try {
    const { payload } = await jwtVerify(token, appleKeys, { issuer: APPLE_ISSUER, audience: APPLE_BUNDLE_ID });
    if (typeof payload.sub !== "string") return null;
    return { sub: payload.sub, email: typeof payload.email === "string" ? payload.email : null };
  } catch {
    return null;
  }
}

/** 이름은 Apple이 처음 로그인할 때만 알려 준다 */
export function appleDisplayName(name: unknown) {
  const v = typeof name === "string" ? name.trim().slice(0, 30) : "";
  return v || "Apple 회원";
}

/** Apple 계정에 이어진 회원. 처음이면 새로 만든다(약관 동의는 로그인 뒤 동의 화면에서) */
export async function upsertAppleUser(identity: AppleIdentity, name: unknown, refreshToken: string | null = null) {
  const account = await db.account.findUnique({
    where: { provider_providerAccountId: { provider: "apple", providerAccountId: identity.sub } },
    select: { user: true },
  });
  if (account) {
    if (refreshToken) {
      await db.account.update({
        where: { provider_providerAccountId: { provider: "apple", providerAccountId: identity.sub } },
        data: { refresh_token: refreshToken },
      });
    }
    return account.user;
  }
  // 같은 이메일의 다른 회원(카카오 등)과는 묶지 않는다. 이메일이 겹치면 비워 둔다
  const taken = identity.email ? await db.user.findUnique({ where: { email: identity.email }, select: { id: true } }) : null;
  return db.user.create({
    data: {
      name: appleDisplayName(name),
      email: taken ? null : identity.email,
      accounts: { create: { type: "oidc", provider: "apple", providerAccountId: identity.sub, refresh_token: refreshToken } },
    },
  });
}

const APPLE_TEAM_ID = process.env.APPLE_TEAM_ID ?? "W24B6TGPB3";
const APPLE_TIMEOUT = 5000;

/** Apple에 보내는 요청의 비밀번호 역할. Apple에서 받은 키로 그때그때 만든다. 키가 없으면 null */
async function clientSecret() {
  const keyId = process.env.APPLE_KEY_ID?.trim();
  const pem = process.env.APPLE_PRIVATE_KEY?.replace(/\\n/g, "\n").trim();
  if (!keyId || !pem) return null;
  return new SignJWT()
    .setProtectedHeader({ alg: "ES256", kid: keyId })
    .setIssuer(APPLE_TEAM_ID)
    .setSubject(APPLE_BUNDLE_ID)
    .setAudience(APPLE_ISSUER)
    .setIssuedAt()
    .setExpirationTime("5m")
    .sign(await importPKCS8(pem, "ES256"));
}

async function appleRequest(path: "token" | "revoke", params: Record<string, string>) {
  const secret = await clientSecret();
  if (!secret) return null;
  const res = await fetch(`${APPLE_ISSUER}/auth/${path}`, {
    method: "POST",
    body: new URLSearchParams({ client_id: APPLE_BUNDLE_ID, client_secret: secret, ...params }),
    signal: AbortSignal.timeout(APPLE_TIMEOUT),
  });
  if (!res.ok) throw new Error(`Apple ${path} ${res.status}`);
  return res;
}

/** 로그인 때 받은 일회용 코드를, 탈퇴할 때 연결을 끊는 데 쓸 토큰으로 바꾼다. 실패해도 로그인은 막지 않는다 */
export async function exchangeAppleCode(code: unknown, sub: string): Promise<string | null> {
  if (typeof code !== "string" || !code) return null;
  try {
    const res = await appleRequest("token", { grant_type: "authorization_code", code });
    if (!res) return null;
    const body = (await res.json()) as { refresh_token?: string; id_token?: string };
    // 다른 사람의 코드가 섞이지 않았는지 같은 Apple 계정인지 확인한다
    const owner = body.id_token ? await verifyAppleToken(body.id_token) : null;
    return owner?.sub === sub && body.refresh_token ? body.refresh_token : null;
  } catch (e) {
    console.error("Apple 코드 교환 실패", e instanceof Error ? e.message : "");
    return null;
  }
}

/** 탈퇴한 회원의 Apple 연결을 끊는다 (FN-072, 가이드라인 5.1.1(v)). 실패해도 탈퇴는 막지 않는다 */
export async function revokeAppleToken(refreshToken: string) {
  try {
    const res = await appleRequest("revoke", { token: refreshToken, token_type_hint: "refresh_token" });
    if (!res) console.error("Apple 연결 해지 건너뜀: 키 없음");
  } catch (e) {
    console.error("Apple 연결 해지 실패", e instanceof Error ? e.message : "");
  }
}
