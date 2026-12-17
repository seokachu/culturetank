import { handle } from "@/server/api";
import { requireCron } from "@/server/cron";
import { syncSeoulEvents } from "@/server/services/seoul-events";

// API-902 (Vercel Cron 은 GET 으로 호출)
const run = handle(async (req) => {
  requireCron(req);
  return syncSeoulEvents();
});
export { run as GET, run as POST };
