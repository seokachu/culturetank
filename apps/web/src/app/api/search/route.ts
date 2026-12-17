import { handle, publicJson } from "@/server/api";
import { searchAll } from "@/server/services/search";
import { keywordSchema } from "@/lib/validation";

// API-030
export const GET = handle(async (req) => {
  const q = keywordSchema.parse(req.nextUrl.searchParams.get("q") ?? "");
  return publicJson(await searchAll(q));
});
