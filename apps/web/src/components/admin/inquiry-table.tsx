"use client";

import Link from "next/link";
import { useState } from "react";
import { InquiryStatusBadge } from "@/components/mypage/inquiry-status-badge";
import { inquiries, inquiryCategories, type InquiryStatus } from "@/lib/sample-data";
import { cn } from "@/lib/utils";

// FN-094: 상태·분류 필터, 오래된 미답변 순 기본 정렬
export function InquiryTable() {
  const [status, setStatus] = useState<InquiryStatus | "all">("all");
  const [category, setCategory] = useState<string>("all");
  const list = inquiries
    .filter((q) => (status === "all" || q.status === status) && (category === "all" || q.category === category))
    .sort((a, b) => (a.status === b.status ? a.date.localeCompare(b.date) : a.status === "received" ? -1 : 1));

  const chip = (active: boolean) => cn("h-10 rounded-full border px-4 text-sm", active ? "border-primary bg-primary text-primary-foreground" : "hover:border-brand");

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {(
          [
            ["all", "전체"],
            ["received", "접수"],
            ["answered", "답변 완료"],
          ] as const
        ).map(([v, l]) => (
          <button key={v} type="button" aria-pressed={status === v} onClick={() => setStatus(v)} className={chip(status === v)}>
            {l}
          </button>
        ))}
        <label htmlFor="inq-cat" className="sr-only">
          분류
        </label>
        <select id="inq-cat" value={category} onChange={(e) => setCategory(e.target.value)} className="ml-auto h-10 rounded-full border border-input bg-background px-4 text-sm">
          <option value="all">전체 분류</option>
          {inquiryCategories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>
      <div className="overflow-x-auto rounded-2xl border">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead className="bg-muted text-muted-foreground">
            <tr>
              <th scope="col" className="w-24 p-3 font-normal">상태</th>
              <th scope="col" className="w-24 p-3 font-normal">분류</th>
              <th scope="col" className="p-3 font-normal">제목</th>
              <th scope="col" className="w-24 p-3 font-normal">작성자</th>
              <th scope="col" className="w-28 p-3 font-normal">작성일</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {list.map((q) => (
              <tr key={q.id} className="hover:bg-muted/50">
                <td className="p-3">
                  <InquiryStatusBadge status={q.status} />
                </td>
                <td className="p-3 text-muted-foreground">{q.category}</td>
                <td className="p-3">
                  <Link href={`/admin/inquiry/${q.id}`} className="hover:text-brand">
                    {q.title}
                  </Link>
                </td>
                <td className="p-3">{q.author}</td>
                <td className="p-3 tabular-nums">{q.date.replaceAll("-", ".")}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {list.length === 0 && <p className="p-8 text-center text-muted-foreground">해당하는 문의가 없습니다</p>}
      </div>
    </>
  );
}
