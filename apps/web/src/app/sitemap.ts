import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { eventIds } from "@/server/services/events";
import { noticeIds } from "@/server/services/notices";

const staticPaths = [
  "",
  "/about",
  "/park-info",
  "/guide",
  "/gallery",
  "/directions",
  "/event",
  "/notice",
  "/faq",
  "/leaflet",
  "/terms",
  "/privacy",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [events, notices] = await Promise.all([eventIds(), noticeIds()]);
  return [
    ...staticPaths.map((p) => ({ url: `${SITE_URL}${p}` })),
    ...events.map((id) => ({ url: `${SITE_URL}/event/${id}` })),
    ...notices.map((id) => ({ url: `${SITE_URL}/notice/${id}` })),
  ];
}
