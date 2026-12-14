import { Badge } from "@/components/ui/badge";
import { inquiryStatusLabel, type InquiryStatusKey } from "@/lib/labels";

export function InquiryStatusBadge({ status }: { status: InquiryStatusKey }) {
  return (
    <Badge className={`rounded-full border-0 ${status === "ANSWERED" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
      {inquiryStatusLabel[status]}
    </Badge>
  );
}
