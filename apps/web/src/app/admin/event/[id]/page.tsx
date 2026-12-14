import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminPageTitle } from "@/components/admin/admin-page-title";
import { EventForm } from "@/components/admin/event-form";
import { events, getEvent } from "@/lib/sample-data";

export const metadata: Metadata = { title: "행사 수정" };

export function generateStaticParams() {
  return events.map((e) => ({ id: String(e.id) }));
}

export default async function AdminEventEditPage({ params }: PageProps<"/admin/event/[id]">) {
  const event = getEvent(Number((await params).id));
  if (!event) notFound();
  return (
    <>
      <AdminPageTitle title="행사 수정" />
      <EventForm event={event} />
    </>
  );
}
