import { handle, idParam, readJson } from "@/server/api";
import { requireAdmin } from "@/server/session";
import { answerInquiry } from "@/server/services/inquiries";

// API-104
export const PUT = handle<{ id: string }>(async (req, { id }) => answerInquiry(await requireAdmin(), idParam(id), await readJson(req)));
