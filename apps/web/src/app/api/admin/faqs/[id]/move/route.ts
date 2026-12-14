import { z } from "zod";
import { handle, idParam, readJson } from "@/server/api";
import { requireAdmin } from "@/server/session";
import { moveFaq } from "@/server/services/admin";

// API-123
export const POST = handle<{ id: string }>(async (req, { id }) => {
  await requireAdmin();
  const { direction } = z.object({ direction: z.enum(["up", "down"]) }).parse(await readJson(req));
  return moveFaq(idParam(id), direction);
});
