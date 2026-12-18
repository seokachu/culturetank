import "server-only";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { db } from "@/server/db";

// 앱의 Apple 로그인 (FN-070). iOS가 준 신분 토큰을 Apple 공개키로 확인하고 회원을 찾거나 만든다.
// 웹에서는 Apple 로그인을 쓰지 않아 Services ID·비밀 키가 필요 없다.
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
export async function upsertAppleUser(identity: AppleIdentity, name: unknown) {
  const account = await db.account.findUnique({
    where: { provider_providerAccountId: { provider: "apple", providerAccountId: identity.sub } },
    select: { user: true },
  });
  if (account) return account.user;
  // 같은 이메일의 다른 회원(카카오 등)과는 묶지 않는다. 이메일이 겹치면 비워 둔다
  const taken = identity.email ? await db.user.findUnique({ where: { email: identity.email }, select: { id: true } }) : null;
  return db.user.create({
    data: {
      name: appleDisplayName(name),
      email: taken ? null : identity.email,
      accounts: { create: { type: "oidc", provider: "apple", providerAccountId: identity.sub } },
    },
  });
}
