import { Badge } from "@/components/ui/badge";
import { inquiryStatusLabel, type InquiryStatus } from "@/lib/sample-data";

export function InquiryStatusBadge({ status }: { status: InquiryStatus }) {
  return (
    <Badge className={`rounded-full border-0 ${status === "answered" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
      {inquiryStatusLabel[status]}
    </Badge>
  );
}
