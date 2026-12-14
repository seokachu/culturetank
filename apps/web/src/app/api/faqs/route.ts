import { handle, publicJson } from "@/server/api";
import { listFaqs } from "@/server/services/faqs";

// API-020 (검색은 화면에서 거른다: FAQ 수가 적음)
export const GET = handle(async () => publicJson({ items: await listFaqs() }));
