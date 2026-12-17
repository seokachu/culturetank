import Link from "next/link";
import { Plus } from "lucide-react";

export function AdminPageTitle({ title, newHref, newLabel, children }: { title: string; newHref?: string; newLabel?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <h1 className="text-4xl">{title}</h1>
      <div className="flex flex-wrap gap-2">
        {children}
        {newHref && (
        <Link href={newHref} className="inline-flex h-10 items-center gap-1 rounded-full border border-[#111] bg-primary px-4 text-sm font-bold text-primary-foreground">
          <Plus className="size-4" /> {newLabel}
        </Link>
        )}
      </div>
    </div>
  );
}
