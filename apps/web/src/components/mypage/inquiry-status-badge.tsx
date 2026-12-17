import { Badge } from "@/components/ui/badge";
import { inquiryStatusLabel, type InquiryStatusKey } from "@/lib/labels";

export function InquiryStatusBadge({ status }: { status: InquiryStatusKey }) {
  return (
    <Badge className={`rounded-full border-[#111] ${status === "ANSWERED" ? "bg-pop-mint text-[#111]" : "bg-white text-[#111]"}`}>
      {inquiryStatusLabel[status]}
    </Badge>
  );
}
