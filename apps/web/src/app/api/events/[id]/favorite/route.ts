import { handle, idParam } from "@/server/api";
import { requireUser } from "@/server/session";
import { setFavorite } from "@/server/services/me";

// API-012 관심 등록
export const PUT = handle<{ id: string }>(async (_req, { id }) => setFavorite(await requireUser(), idParam(id), true));
// API-013 관심 해제
export const DELETE = handle<{ id: string }>(async (_req, { id }) => setFavorite(await requireUser(), idParam(id), false));
