import { handle } from "@/server/api";
import { requireAdmin } from "@/server/session";
import { syncEvents } from "@/server/services/sync-events";

// API-113
export const POST = handle(async () => {
  await requireAdmin();
  return syncEvents();
});
