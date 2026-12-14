import { created, handle, readJson } from "@/server/api";
import { requireAdmin } from "@/server/session";
import { createFaq } from "@/server/services/admin";

// API-120
export const POST = handle(async (req) => {
  await requireAdmin();
  return created(await createFaq(await readJson(req)));
});
