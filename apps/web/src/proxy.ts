import { NextResponse, type NextRequest } from "next/server";

// 회원·관리자 화면: 세션 쿠키가 없으면 바로 로그인 화면으로 (IA 5장).
// 쿠키만 보는 빠른 1차 확인이고, 실제 권한 확인은 화면(server/page-auth.ts)과 API(server/session.ts)에서 한다.
export function proxy(req: NextRequest) {
  const hasSession = req.cookies.has("authjs.session-token") || req.cookies.has("__Secure-authjs.session-token");
  if (hasSession) return NextResponse.next();
  const url = new URL("/login", req.url);
  url.searchParams.set("next", req.nextUrl.pathname + req.nextUrl.search);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/mypage/:path*", "/inquiry/new", "/admin/:path*", "/agreements"],
};
