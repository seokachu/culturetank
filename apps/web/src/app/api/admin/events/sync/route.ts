import { handle } from "@/server/api";
import { requireAdmin } from "@/server/session";
import { syncSeoulEvents } from "@/server/services/seoul-events";

// API-113
export const POST = handle(async () => {
  await requireAdmin();
  return syncSeoulEvents();
});
