"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { MessageCircleQuestion, Search } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/common/empty-state";
import { faqCategoryKeys, faqCategoryLabel, type FaqCategoryKey } from "@/lib/labels";

type Faq = { id: number; category: FaqCategoryKey; question: string; answer: string };
import { cn } from "@/lib/utils";

// FN-050: 분류 탭 + 검색 + 여러 개 열리는 아코디언, #faq-12 로 들어오면 해당 질문을 연다
export function FaqList({ faqs }: { faqs: Faq[] }) {
  const [category, setCategory] = useState<FaqCategoryKey | "ALL">("ALL");
  const [keyword, setKeyword] = useState("");
  const [open, setOpen] = useState<string[]>([]);

  useEffect(() => {
    const hash = location.hash.slice(1);
    if (!hash.startsWith("faq-")) return;
    const id = requestAnimationFrame(() => {
      setOpen([hash]);
      document.getElementById(hash)?.scrollIntoView({ block: "center" });
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const list = useMemo(
    () =>
      faqs.filter(
        (f) => (category === "ALL" || f.category === category) && (!keyword.trim() || f.question.includes(keyword.trim()) || f.answer.includes(keyword.trim())),
      ),
    [faqs, category, keyword],
  );

  return (
    <>
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <label htmlFor="faq-search" className="sr-only">
          질문 검색
        </label>
        <Input id="faq-search" value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="궁금한 내용을 입력하세요" className="h-12 rounded-full pl-12 text-base" />
      </div>

      <div role="group" aria-label="분류" className="mt-5 flex gap-2 overflow-x-auto">
        {(["ALL", ...faqCategoryKeys] as const).map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={category === c}
            onClick={() => setCategory(c)}
            className={cn(
              "h-11 shrink-0 rounded-full border px-5",
              category === c ? "border-primary bg-primary text-primary-foreground" : "hover:border-brand hover:text-brand",
            )}
          >
            {c === "ALL" ? "전체" : faqCategoryLabel[c]}
          </button>
        ))}
      </div>

      <div className="mt-6" aria-live="polite">
        {list.length === 0 ? (
          <EmptyState icon={MessageCircleQuestion} title="찾는 답이 없나요?">
            <Link href="/inquiry/new" className="inline-flex h-11 items-center rounded-full bg-primary px-5 text-primary-foreground">
              1:1 문의하기
            </Link>
          </EmptyState>
        ) : (
          <Accordion type="multiple" value={open} onValueChange={setOpen} className="border-t">
            {list.map((f) => (
              <AccordionItem key={f.id} value={`faq-${f.id}`} id={`faq-${f.id}`} className="border-b">
                <AccordionTrigger className="py-5 text-base hover:no-underline">
                  <span className="flex gap-3">
                    <span className="font-heading text-lg text-brand" aria-hidden>
                      Q
                    </span>
                    <span>
                      <span className="mr-2 text-sm text-muted-foreground">[{faqCategoryLabel[f.category]}]</span>
                      {f.question}
                    </span>
                  </span>
                </AccordionTrigger>
                <AccordionContent className="flex gap-3 rounded-2xl bg-muted p-5 text-[15px] leading-relaxed">
                  <span className="font-heading text-lg text-rose-text" aria-hidden>
                    A
                  </span>
                  <p>{f.answer}</p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        )}
      </div>
    </>
  );
}
