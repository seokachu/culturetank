import NextAuth, { type NextAuthConfig } from "next-auth";
import type { Provider } from "next-auth/providers";
import Apple from "next-auth/providers/apple";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import Kakao from "next-auth/providers/kakao";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { db } from "@/server/db";
import { DEMO_EMAIL } from "@/lib/demo";
import { exchangeAppleCode, upsertAppleUser, verifyAppleToken } from "@/server/apple";

// ADR-0003 소셜 로그인. 키가 설정된 제공자만 켠다.
const providers: Provider[] = [];
if (process.env.AUTH_KAKAO_ID) providers.push(Kakao);
if (process.env.AUTH_GOOGLE_ID) providers.push(Google);
if (process.env.AUTH_APPLE_ID) providers.push(Apple);

/** 로컬 개발 전용: 소셜 계정 없이 테스트 회원·관리자로 로그인 */
export const devLoginEnabled = process.env.AUTH_DEV_LOGIN === "true" && process.env.NODE_ENV !== "production";
if (devLoginEnabled) {
  providers.push(
    Credentials({
      id: "dev-login",
      name: "테스트 계정",
      credentials: { role: {} },
      async authorize(credentials) {
        const admin = credentials?.role === "ADMIN";
        const email = admin ? "admin@dev.local" : "member@dev.local";
        return db.user.upsert({
          where: { email },
          update: {},
          create: { email, name: admin ? "테스트 관리자" : "테스트 회원", role: admin ? "ADMIN" : "USER", agreedTermsAt: new Date() },
        });
      },
    }),
  );
}

/** 포트폴리오 방문자용 관리자 체험 (FN-099). 일반 회원 권한이고, 관리자 화면 보기만 따로 허용한다 */
providers.push(
  Credentials({
    id: "demo-admin",
    name: "관리자 체험",
    credentials: {},
    async authorize() {
      return db.user.upsert({
        where: { email: DEMO_EMAIL },
        update: {},
        create: { email: DEMO_EMAIL, name: "체험 관리자", role: "USER", agreedTermsAt: new Date() },
      });
    },
  }),
);

/** iOS 앱의 Apple 로그인 (FN-070, App Store 가이드라인 4.8). 앱이 받은 신분 토큰을 확인한다 */
providers.push(
  Credentials({
    id: "apple-app",
    name: "Apple",
    credentials: { identityToken: {}, name: {}, authorizationCode: {} },
    async authorize(credentials) {
      const token = credentials?.identityToken;
      const identity = typeof token === "string" ? await verifyAppleToken(token) : null;
      if (!identity) return null;
      return upsertAppleUser(identity, credentials?.name, await exchangeAppleCode(credentials?.authorizationCode, identity.sub));
    },
  }),
);

export const enabledProviders = providers.map((p) => (typeof p === "function" ? p().id : p.id));

const config: NextAuthConfig = {
  adapter: PrismaAdapter(db),
  // Credentials(테스트 로그인)를 함께 쓰기 위해 JWT 세션. 권한은 요청마다 DB에서 다시 확인한다(server/session.ts).
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 30 },
  providers,
  pages: { signIn: "/login" },
  callbacks: {
    jwt({ token, user }) {
      if (user?.id) token.uid = user.id;
      return token;
    },
    session({ session, token }) {
      if (token.uid) session.user.id = token.uid as string;
      return session;
    },
    // 로그인 후 이동 주소는 우리 사이트 안으로만 (FN-070 처리 흐름 3)
    redirect({ url, baseUrl }) {
      if (url.startsWith("/")) return `${baseUrl}${url}`;
      if (new URL(url).origin === baseUrl) return url;
      return baseUrl;
    },
  },
};

export const { handlers, auth, signIn, signOut } = NextAuth(config);
