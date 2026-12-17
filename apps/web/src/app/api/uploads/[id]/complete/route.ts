import { handle } from "@/server/api";
import { requireUser } from "@/server/session";
import { completeUpload } from "@/server/services/uploads";

// API-046
export const POST = handle<{ id: string }>(async (_req, { id }) => completeUpload(await requireUser(), id));
