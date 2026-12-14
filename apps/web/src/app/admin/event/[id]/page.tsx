import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminPageTitle } from "@/components/admin/admin-page-title";
import { EventForm } from "@/components/admin/event-form";
import { pageAdmin } from "@/server/page-auth";
import { getEvent } from "@/server/services/events";

export const metadata: Metadata = { title: "행사 수정" };

export function generateStaticParams() {
  return [{ id: "0" }];
}

export default async function AdminEventEditPage({ params }: PageProps<"/admin/event/[id]">) {
  if (!(await pageAdmin())) return null;
  const event = await getEvent(Number((await params).id));
  if (!event) notFound();
  return (
    <>
      <AdminPageTitle title="행사 수정" />
      <EventForm event={event} />
    </>
  );
}
