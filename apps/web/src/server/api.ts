import "server-only";
import { connection, NextResponse, type NextRequest } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { toErrorBody } from "@/server/errors";
import { AppError } from "@/server/errors";
import { DEMO_MESSAGE, isDemoEmail } from "@/lib/demo";

type Ctx<P> = { params: Promise<P> };

/**
 * Route Handler 공통 처리
 * - 상태를 바꾸는 요청은 Origin 헤더 확인 (API 명세 2장 CSRF)
 * - AppError·ZodError를 { error: { code, message, field } } 로 변환
 */
export function handle<P = Record<string, string>>(fn: (req: NextRequest, params: P) => Promise<unknown>) {
  return async (req: NextRequest, ctx: Ctx<P>) => {
    await connection(); // API는 항상 요청마다 실행 (빌드 때 미리 만들지 않음)
    try {
      if (req.method !== "GET" && req.method !== "HEAD") {
        checkOrigin(req);
        // 관리자 체험 계정은 관심 행사·문의·탈퇴 같은 회원 기능도 바꾸지 못한다 (FN-099)
        const { auth } = await import("@/auth"); // 정적으로 불러오면 모듈이 서로 물려 handle이 비어 버린다
        if (isDemoEmail((await auth())?.user?.email)) throw new AppError("FORBIDDEN", DEMO_MESSAGE);
      }
      const result = await fn(req, await ctx.params);
      if (result instanceof Response) return result;
      if (result === undefined) return new NextResponse(null, { status: 204 });
      return NextResponse.json(result, { headers: { "Cache-Control": "private, no-store" } });
    } catch (err) {
      unstable_rethrow(err); // Next.js 내부 신호(redirect, 프리렌더 중단 등)는 그대로 넘긴다
      const { status, body } = toErrorBody(err);
      return NextResponse.json(body, { status });
    }
  };
}

function checkOrigin(req: NextRequest) {
  // 앱(웹뷰)은 같은 도메인을 열기 때문에 Origin이 같다. 크론은 Origin 없이 비밀 키로 호출.
  const origin = req.headers.get("origin");
  if (!origin) {
    if (req.nextUrl.pathname.startsWith("/api/cron/")) return;
    throw new AppError("FORBIDDEN", "허용되지 않은 요청이에요");
  }
  if (origin !== req.nextUrl.origin) throw new AppError("FORBIDDEN", "허용되지 않은 요청이에요");
}

export async function readJson(req: NextRequest) {
  try {
    return await req.json();
  } catch {
    throw new AppError("VALIDATION_ERROR", "요청 형식이 올바르지 않아요");
  }
}

export const created = (data: unknown) => NextResponse.json(data, { status: 201 });

/** 공개 조회 API 캐시 (API 명세 2장) */
export const publicJson = (data: unknown) =>
  NextResponse.json(data, { headers: { "Cache-Control": "s-maxage=60, stale-while-revalidate=300" } });

export const idParam = (v: string) => {
  const n = Number(v);
  if (!Number.isInteger(n) || n < 1) throw new AppError("NOT_FOUND", "찾을 수 없어요");
  return n;
};
