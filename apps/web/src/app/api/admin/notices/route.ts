import { created, handle, readJson } from "@/server/api";
import { requireAdmin } from "@/server/session";
import { createNotice } from "@/server/services/admin";

// API-100
export const POST = handle(async (req) => created(await createNotice(await requireAdmin(), await readJson(req))));
