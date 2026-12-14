import { handle, publicJson } from "@/server/api";
import { listEvents } from "@/server/services/events";

const statuses = ["ongoing", "upcoming", "ended", "all"] as const;

// API-010
export const GET = handle(async (req) => {
  const raw = req.nextUrl.searchParams.get("status") ?? "ongoing";
  const status = (statuses as readonly string[]).includes(raw) ? (raw as (typeof statuses)[number]) : "ongoing";
  return publicJson({ items: await listEvents(status) });
});
