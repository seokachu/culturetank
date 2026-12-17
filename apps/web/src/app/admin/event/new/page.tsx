import type { Metadata } from "next";
import { AdminPageTitle } from "@/components/admin/admin-page-title";
import { EventForm } from "@/components/admin/event-form";
import { pageAdmin } from "@/server/page-auth";

export const metadata: Metadata = { title: "행사 등록" };

export default async function AdminEventNewPage() {
  if (!(await pageAdmin())) return null;
  return (
    <>
      <AdminPageTitle title="행사 등록" />
      <EventForm />
    </>
  );
}
