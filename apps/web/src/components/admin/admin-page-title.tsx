import Link from "next/link";
import { Plus } from "lucide-react";

export function AdminPageTitle({ title, newHref, newLabel }: { title: string; newHref?: string; newLabel?: string }) {
  return (
    <div className="mb-6 flex items-center justify-between gap-4">
      <h1 className="font-sans text-2xl font-bold">{title}</h1>
      {newHref && (
        <Link href={newHref} className="inline-flex h-10 items-center gap-1 rounded-full bg-primary px-4 text-sm text-primary-foreground hover:bg-brand-strong">
          <Plus className="size-4" /> {newLabel}
        </Link>
      )}
    </div>
  );
}
