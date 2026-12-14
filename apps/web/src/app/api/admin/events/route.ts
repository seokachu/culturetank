import { created, handle, readJson } from "@/server/api";
import { requireAdmin } from "@/server/session";
import { createEvent } from "@/server/services/admin";

// API-110
export const POST = handle(async (req) => {
  await requireAdmin();
  return created(await createEvent(await readJson(req)));
});
