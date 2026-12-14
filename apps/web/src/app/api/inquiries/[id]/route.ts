import { handle, idParam, readJson } from "@/server/api";
import { requireUser } from "@/server/session";
import { deleteMyInquiry, getMyInquiry, updateMyInquiry } from "@/server/services/inquiries";

// API-043
export const GET = handle<{ id: string }>(async (_req, { id }) => getMyInquiry(await requireUser(), idParam(id)));
// API-044
export const PATCH = handle<{ id: string }>(async (req, { id }) => updateMyInquiry(await requireUser(), idParam(id), await readJson(req)));
// API-045
export const DELETE = handle<{ id: string }>(async (_req, { id }) => deleteMyInquiry(await requireUser(), idParam(id)));
