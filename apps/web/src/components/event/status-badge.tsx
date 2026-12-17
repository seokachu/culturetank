import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { EventStatus } from "@/lib/dates";
import { eventStatusLabel } from "@/lib/labels";

const style: Record<EventStatus, string> = {
  ongoing: "bg-pop-yellow text-[#111]",
  upcoming: "bg-white text-[#111]",
  ended: "bg-[#e4dfd3] text-[#111]",
};

export function StatusBadge({ status, className }: { status: EventStatus; className?: string }) {
  return <Badge className={cn("rounded-full border-[#111]", style[status], className)}>{eventStatusLabel[status]}</Badge>;
}
