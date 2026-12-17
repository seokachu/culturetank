import { handle, idParam, readJson } from "@/server/api";
import { requireAdmin } from "@/server/session";
import { deleteFaq, updateFaq } from "@/server/services/admin";

// API-121
export const PATCH = handle<{ id: string }>(async (req, { id }) => {
  await requireAdmin();
  return updateFaq(idParam(id), await readJson(req));
});
// API-122
export const DELETE = handle<{ id: string }>(async (_req, { id }) => {
  await requireAdmin();
  return deleteFaq(idParam(id));
});
