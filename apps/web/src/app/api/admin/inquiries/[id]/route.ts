import { handle, idParam } from "@/server/api";
import { requireAdmin } from "@/server/session";
import { adminGetInquiry } from "@/server/services/inquiries";

// API-105
export const GET = handle<{ id: string }>(async (_req, { id }) => {
  await requireAdmin();
  return adminGetInquiry(idParam(id));
});
