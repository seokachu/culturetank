import type { Metadata } from "next";
import Link from "next/link";
import { Heart } from "lucide-react";
import { EmptyState } from "@/components/common/empty-state";
import { EventCard } from "@/components/event/event-card";
import type { EventStatus } from "@/lib/dates";
import { eventStatusLabel } from "@/lib/labels";
import { pageUser } from "@/server/page-auth";
import { listMyFavorites } from "@/server/services/me";

export const metadata: Metadata = { title: "관심 행사" };

// SCR-073 관심 행사 (FN-073)
export default async function FavoritePage() {
  const user = await pageUser("/mypage/favorite");
  const list = await listMyFavorites(user);
  const groups: EventStatus[] = ["ongoing", "upcoming", "ended"];

  return (
    <>
      <h1 className="mb-6 text-2xl">관심 행사</h1>
      {list.length === 0 ? (
        <EmptyState icon={Heart} title="행사소식에서 관심 행사를 저장해 보세요">
          <Link href="/event" className="inline-flex h-11 items-center rounded-full bg-primary px-5 text-primary-foreground">
            행사소식
          </Link>
        </EmptyState>
      ) : (
        <div className="space-y-10">
          {groups.map((g) => {
            const items = list.filter((e) => e.status === g);
            if (items.length === 0) return null;
            return (
              <section key={g}>
                <h2 className="mb-4 font-sans text-lg font-semibold">
                  {eventStatusLabel[g]} <span className="text-brand">{items.length}</span>
                </h2>
                <ul className="grid gap-6 sm:grid-cols-2">
                  {items.map((e) => (
                    <li key={e.id}>
                      <EventCard event={e} />
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}
