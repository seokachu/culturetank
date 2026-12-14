import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { statusLabel, type EventStatus } from "@/lib/sample-data";

const style: Record<EventStatus, string> = {
  ongoing: "bg-primary text-primary-foreground",
  upcoming: "bg-brand-subtle text-brand",
  ended: "bg-muted text-muted-foreground",
};

export function StatusBadge({ status, className }: { status: EventStatus; className?: string }) {
  return <Badge className={cn("rounded-full border-0", style[status], className)}>{statusLabel[status]}</Badge>;
}
