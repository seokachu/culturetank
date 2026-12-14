import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { EventStatus } from "@/lib/dates";
import { eventStatusLabel } from "@/lib/labels";

const style: Record<EventStatus, string> = {
  ongoing: "bg-primary text-primary-foreground",
  upcoming: "bg-brand-subtle text-brand",
  ended: "bg-muted text-muted-foreground",
};

export function StatusBadge({ status, className }: { status: EventStatus; className?: string }) {
  return <Badge className={cn("rounded-full border-0", style[status], className)}>{eventStatusLabel[status]}</Badge>;
}
