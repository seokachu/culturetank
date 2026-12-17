import { handle } from "@/server/api";
import { requireAdmin } from "@/server/session";
import { adminListInquiries } from "@/server/services/inquiries";
import type { InquiryCategory, InquiryStatus } from "@/generated/prisma/client";

// API-103
export const GET = handle(async (req) => {
  await requireAdmin();
  const sp = req.nextUrl.searchParams;
  return adminListInquiries({
    status: (sp.get("status") as InquiryStatus) || undefined,
    category: (sp.get("category") as InquiryCategory) || undefined,
    page: Math.max(1, Number(sp.get("page")) || 1),
  });
});
