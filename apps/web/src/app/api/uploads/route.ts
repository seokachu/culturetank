import { created, handle, readJson } from "@/server/api";
import { requireUser } from "@/server/session";
import { startUpload } from "@/server/services/uploads";

// API-041
export const POST = handle(async (req) => created(await startUpload(await requireUser(), await readJson(req))));
