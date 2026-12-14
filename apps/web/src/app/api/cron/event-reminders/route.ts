import { handle } from "@/server/api";
import { requireCron } from "@/server/cron";
import { sendEventReminders } from "@/server/services/cron";

// API-900 (Vercel Cron 은 GET 으로 호출)
const run = handle(async (req) => {
  requireCron(req);
  return sendEventReminders();
});
export { run as GET, run as POST };
