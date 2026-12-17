import { handle, idParam } from "@/server/api";
import { notFound } from "@/server/errors";
import { getNotice, incrementNoticeView } from "@/server/services/notices";

// API-002 (조회수 증가)
export const GET = handle<{ id: string }>(async (_req, { id }) => {
  const n = idParam(id);
  if (!(await incrementNoticeView(n))) throw notFound();
  return getNotice(n);
});
