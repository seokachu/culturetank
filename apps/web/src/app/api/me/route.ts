import { handle } from "@/server/api";
import { getCurrentUser, requireUser } from "@/server/session";
import { deleteAccount, me } from "@/server/services/me";

// API-051 (비로그인이면 user: null — 헤더 표시용)
export const GET = handle(async () => {
  const user = await getCurrentUser();
  return { user: user ? me(user) : null };
});

// API-050 회원 탈퇴
export const DELETE = handle(async () => deleteAccount(await requireUser()));
