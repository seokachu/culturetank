import Link from "next/link";
import { CalendarCheck, CalendarClock, MessageSquareWarning, Users } from "lucide-react";
import { InquiryStatusBadge } from "@/components/mypage/inquiry-status-badge";
import { dotDate } from "@/lib/dates";
import { pageAdmin } from "@/server/page-auth";
import { demoListInquiries } from "@/lib/demo";
import { dashboard } from "@/server/services/admin";
import { adminListInquiries } from "@/server/services/inquiries";

// SCR-080 대시보드 (FN-095, API-130)
export default async function AdminDashboardPage() {
  const admin = await pageAdmin();
  if (!admin) return null;
  // FN-099 체험 계정에는 실제 문의 대신 예시 문의를 보여 준다
  const [stats, pending] = await Promise.all([dashboard(), admin.demo ? demoListInquiries({ status: "RECEIVED" }) : adminListInquiries({ status: "RECEIVED", pageSize: 5 })]);
  const cards = [
    { label: "미답변 문의", value: admin.demo ? pending.total : stats.unansweredInquiries, href: "/admin/inquiry", icon: MessageSquareWarning, highlight: true },
    { label: "진행 중 행사", value: stats.ongoingEvents, href: "/admin/event", icon: CalendarCheck },
    { label: "예정 행사", value: stats.upcomingEvents, href: "/admin/event", icon: CalendarClock },
    { label: "회원", value: stats.members.toLocaleString(), icon: Users },
  ];

  return (
    <>
      <h1 className="mb-6 text-4xl">대시보드</h1>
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
                <Link href={href} className="block rounded-2xl border bg-card p-5 hover:bg-accent hover:text-accent-foreground">
                  {body}
                </Link>
              ) : (
                <div className="rounded-2xl border bg-card p-5">{body}</div>
              )}
            </li>
          );
        })}
      </ul>

      <section className="mt-10">
        <h2 className="mb-3 text-2xl">답변을 기다리는 문의</h2>
        {pending.items.length === 0 ? (
          <p className="rounded-2xl border bg-card p-6 text-center text-muted-foreground">모든 문의에 답변했어요</p>
        ) : (
          <ul className="divide-y overflow-hidden rounded-2xl border bg-card">
            {pending.items.map((q) => (
              <li key={q.id}>
                <Link href={`/admin/inquiry/${q.id}`} className="flex items-center gap-3 p-4 hover:bg-muted focus-visible:focus-inset">
                  <InquiryStatusBadge status={q.status} />
                  <span className="flex-1 truncate">{q.title}</span>
                  <span className="text-sm text-muted-foreground">{dotDate(q.date)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
