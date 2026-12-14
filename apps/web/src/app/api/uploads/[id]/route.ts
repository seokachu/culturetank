import { handle } from "@/server/api";
import { requireUser } from "@/server/session";
import { deleteUpload } from "@/server/services/uploads";

// API-047
export const DELETE = handle<{ id: string }>(async (_req, { id }) => deleteUpload(await requireUser(), id));
