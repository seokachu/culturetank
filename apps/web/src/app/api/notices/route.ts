import { handle, publicJson } from "@/server/api";
import { listNotices } from "@/server/services/notices";
import { keywordSchema } from "@/lib/validation";

// API-001
export const GET = handle(async (req) => {
  const sp = req.nextUrl.searchParams;
  const raw = sp.get("keyword");
  const keyword = raw ? keywordSchema.parse(raw) : undefined;
  const page = Math.max(1, Number(sp.get("page")) || 1);
  return publicJson(await listNotices({ keyword, page }));
});
