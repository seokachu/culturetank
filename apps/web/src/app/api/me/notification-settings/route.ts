import { handle, readJson } from "@/server/api";
import { requireUser } from "@/server/session";
import { updateNotificationSettings } from "@/server/services/me";

// API-061
export const GET = handle(async () => {
  const u = await requireUser();
  return { notifyEvent: u.notifyEvent, notifyInquiry: u.notifyInquiry };
});
// API-062
export const PATCH = handle(async (req) => updateNotificationSettings(await requireUser(), await readJson(req)));
