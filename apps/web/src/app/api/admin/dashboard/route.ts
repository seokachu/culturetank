import { handle } from "@/server/api";
import { requireAdmin } from "@/server/session";
import { dashboard } from "@/server/services/admin";

// API-130
export const GET = handle(async () => {
  await requireAdmin();
  return dashboard();
});
