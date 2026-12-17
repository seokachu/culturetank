import { handle, idParam, readJson } from "@/server/api";
import { requireAdmin } from "@/server/session";
import { deleteEvent, updateEvent } from "@/server/services/admin";

// API-111
export const PATCH = handle<{ id: string }>(async (req, { id }) => {
  await requireAdmin();
  return updateEvent(idParam(id), await readJson(req));
});
// API-112 (소프트 삭제)
export const DELETE = handle<{ id: string }>(async (_req, { id }) => {
  await requireAdmin();
  return deleteEvent(idParam(id));
});
