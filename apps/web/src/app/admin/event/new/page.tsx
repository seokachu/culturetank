import type { Metadata } from "next";
import { AdminPageTitle } from "@/components/admin/admin-page-title";
import { EventForm } from "@/components/admin/event-form";

export const metadata: Metadata = { title: "행사 등록" };

export default function AdminEventNewPage() {
  return (
    <>
      <AdminPageTitle title="행사 등록" />
      <EventForm />
    </>
  );
}
