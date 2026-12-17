import { created, handle, readJson } from "@/server/api";
import { requireUser } from "@/server/session";
import { createInquiry, listMyInquiries } from "@/server/services/inquiries";

// API-040 문의 등록 (Idempotency-Key 헤더로 중복 등록 방지)
export const POST = handle(async (req) => {
  const user = await requireUser();
  return created(await createInquiry(user, await readJson(req), req.headers.get("idempotency-key")));
});

// API-042 내 문의 목록
export const GET = handle(async (req) => {
  const page = Math.max(1, Number(req.nextUrl.searchParams.get("page")) || 1);
  return listMyInquiries(await requireUser(), page);
});
