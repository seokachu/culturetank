import Link from "next/link";
import { CalendarCheck, CalendarClock, MessageSquareWarning, Users } from "lucide-react";
import { adminStats, inquiries } from "@/lib/sample-data";
import { InquiryStatusBadge } from "@/components/mypage/inquiry-status-badge";

// SCR-080 대시보드 (FN-095)
export default function AdminDashboardPage() {
  const cards = [
    { label: "미답변 문의", value: adminStats.unansweredInquiries, href: "/admin/inquiry?status=received", icon: MessageSquareWarning, highlight: true },
    { label: "진행 중 행사", value: adminStats.ongoingEvents, href: "/admin/event", icon: CalendarCheck },
    { label: "예정 행사", value: adminStats.upcomingEvents, href: "/admin/event", icon: CalendarClock },
    { label: "회원", value: adminStats.members.toLocaleString(), icon: Users },
  ];
  const pending = inquiries.filter((q) => q.status === "received");

  return (
    <>
      <h1 className="mb-6 font-sans text-2xl font-bold">대시보드</h1>
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map(({ label, value, href, icon: Icon, highlight }) => {
          const body = (
            <>
              <Icon className={`size-5 ${highlight ? "text-brand" : "text-muted-foreground"}`} aria-hidden />
              <p className="mt-4 text-sm text-muted-foreground">{label}</p>
              <p className={`text-3xl font-bold tabular-nums ${highlight ? "text-brand" : ""}`}>{value}</p>
            </>
          );
          return (
            <li key={label}>
              {href ? (
                <Link href={href} className="block rounded-2xl border p-5 hover:border-brand">
                  {body}
                </Link>
              ) : (
                <div className="rounded-2xl border p-5">{body}</div>
              )}
            </li>
          );
        })}
      </ul>

      <section className="mt-10">
        <h2 className="mb-3 font-sans text-lg font-semibold">답변을 기다리는 문의</h2>
        <ul className="divide-y rounded-2xl border">
          {pending.map((q) => (
            <li key={q.id}>
              <Link href={`/admin/inquiry/${q.id}`} className="flex items-center gap-3 p-4 hover:bg-muted">
                <InquiryStatusBadge status={q.status} />
                <span className="flex-1 truncate">{q.title}</span>
                <span className="text-sm text-muted-foreground">{q.date.replaceAll("-", ".")}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
