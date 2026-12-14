import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/server/db";

/** API-020 */
export async function listFaqs() {
  "use cache";
  cacheTag("faqs");
  cacheLife("hours");
  return db.faq.findMany({ orderBy: [{ category: "asc" }, { sortOrder: "asc" }, { id: "asc" }], select: { id: true, category: true, question: true, answer: true, sortOrder: true } });
}

export type FaqDTO = Awaited<ReturnType<typeof listFaqs>>[number];
