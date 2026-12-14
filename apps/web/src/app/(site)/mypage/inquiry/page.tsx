import type { Metadata } from "next";
import Link from "next/link";
import { MessageSquareText, Plus } from "lucide-react";
import { EmptyState } from "@/components/common/empty-state";
import { InquiryStatusBadge } from "@/components/mypage/inquiry-status-badge";
import { inquiries, sampleUser } from "@/lib/sample-data";

export const metadata: Metadata = { title: "내 문의" };

// SCR-071 내 문의 목록 (FN-061)
export default function MyInquiryPage() {
  const list = inquiries.filter((q) => q.author === sampleUser.name);
  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl">내 문의</h1>
        <Link href="/inquiry/new" className="inline-flex h-11 items-center gap-1 rounded-full bg-primary px-5 text-primary-foreground">
          <Plus className="size-4" /> 문의하기
        </Link>
      </div>
      {list.length === 0 ? (
        <EmptyState icon={MessageSquareText} title="아직 남긴 문의가 없어요" />
      ) : (
        <ul className="divide-y border-y">
          {list.map((q) => (
            <li key={q.id}>
              <Link href={`/mypage/inquiry/${q.id}`} className="flex items-center gap-3 py-4 hover:text-brand">
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-muted-foreground">{q.category}</p>
                  <p className="truncate font-medium">{q.title}</p>
                  <p className="mt-0.5 text-sm text-muted-foreground">{q.date.replaceAll("-", ".")}</p>
                </div>
                <InquiryStatusBadge status={q.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
