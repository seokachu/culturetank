import { handle } from "@/server/api";
import { requireUser } from "@/server/session";
import { removeDevice } from "@/server/services/me";

// API-063
export const DELETE = handle<{ token: string }>(async (_req, { token }) => removeDevice(await requireUser(), decodeURIComponent(token)));
