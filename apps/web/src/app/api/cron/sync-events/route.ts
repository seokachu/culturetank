import { handle } from "@/server/api";
import { requireCron } from "@/server/cron";
import { syncEvents } from "@/server/services/sync-events";

// API-902 (Vercel Cron 은 GET 으로 호출)
const run = handle(async (req) => {
  requireCron(req);
  return syncEvents();
});
export { run as GET, run as POST };
