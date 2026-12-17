import { handle } from "@/server/api";
import { requireCron } from "@/server/cron";
import { cleanupOrphanUploads } from "@/server/services/uploads";

// API-901
const run = handle(async (req) => {
  requireCron(req);
  return cleanupOrphanUploads();
});
export { run as GET, run as POST };
