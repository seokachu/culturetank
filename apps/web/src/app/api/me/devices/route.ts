import { handle, readJson } from "@/server/api";
import { requireUser } from "@/server/session";
import { registerDevice } from "@/server/services/me";

// API-060
export const PUT = handle(async (req) => registerDevice(await requireUser(), await readJson(req)));
