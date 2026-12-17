import { handle, idParam, publicJson } from "@/server/api";
import { notFound } from "@/server/errors";
import { getEvent } from "@/server/services/events";

// API-011
export const GET = handle<{ id: string }>(async (_req, { id }) => {
  const e = await getEvent(idParam(id));
  if (!e) throw notFound();
  return publicJson(e);
});
