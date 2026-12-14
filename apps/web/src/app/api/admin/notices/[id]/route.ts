import { handle, idParam, readJson } from "@/server/api";
import { requireAdmin } from "@/server/session";
import { deleteNotice, updateNotice } from "@/server/services/admin";

// API-101
export const PATCH = handle<{ id: string }>(async (req, { id }) => updateNotice(await requireAdmin(), idParam(id), await readJson(req)));
// API-102 (소프트 삭제)
export const DELETE = handle<{ id: string }>(async (_req, { id }) => {
  await requireAdmin();
  return deleteNotice(idParam(id));
});
