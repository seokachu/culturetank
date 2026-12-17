import { handle } from "@/server/api";
import { getCurrentUser } from "@/server/session";
import { listMyFavorites, myFavoriteIds } from "@/server/services/me";

// API-014 (?ids=1 이면 행사 id 목록만 — 카드의 하트 표시용, 비로그인은 빈 목록)
export const GET = handle(async (req) => {
  const user = await getCurrentUser();
  if (req.nextUrl.searchParams.get("ids")) return { ids: user ? await myFavoriteIds(user) : [], loggedIn: !!user };
  if (!user) return { items: [] };
  return { items: await listMyFavorites(user) };
});
