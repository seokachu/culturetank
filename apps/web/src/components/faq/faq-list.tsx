"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { MessageCircleQuestion, Search } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/common/empty-state";
import { faqCategoryColor, faqCategoryKeys, faqCategoryLabel, type FaqCategoryKey } from "@/lib/labels";
import { cn } from "@/lib/utils";

type Faq = { id: number; category: FaqCategoryKey; question: string; answer: string };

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
        <Input id="faq-search" value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="궁금한 내용을 입력하세요" className="h-14 rounded-full pl-12 text-lg!" />
      </div>

      <div role="group" aria-label="분류" className="mt-5 flex flex-wrap gap-2">
        {(["ALL", ...faqCategoryKeys] as const).map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={category === c}
            onClick={() => setCategory(c)}
            className={cn("chip", category === c && "chip-on", category === c && c !== "ALL" && cn(faqCategoryColor[c], "text-[#111]"))}
          >
            {c === "ALL" ? "전체" : faqCategoryLabel[c]}
          </button>
        ))}
      </div>

      <div className="mt-6" aria-live="polite">
        {list.length === 0 ? (
          <EmptyState icon={MessageCircleQuestion} title="찾는 답이 없나요?">
            <Link href="/inquiry/new" className="btn">
              1:1 문의하기
            </Link>
          </EmptyState>
        ) : (
          <Accordion type="multiple" value={open} onValueChange={setOpen} className="space-y-4 border-0">
            {list.map((f) => (
              <AccordionItem key={f.id} value={`faq-${f.id}`} id={`faq-${f.id}`} className="box overflow-hidden border-b has-[[data-slot=accordion-trigger]:focus-visible]:focus-pop">
                <AccordionTrigger className="rounded-none px-5 py-5 text-lg font-bold hover:bg-accent hover:text-accent-foreground hover:no-underline">
                  {/* 모바일: 분류 배지를 위에 Q와 같은 왼쪽 선에 두고, Q를 질문 첫 줄에 맞춘다. sm 이상: Q·배지·질문 한 줄 */}
                  <span className="grid grid-cols-[auto_1fr] items-start gap-x-3 gap-y-2 text-left sm:flex sm:items-center">
                    <Badge className={cn("col-span-2 justify-self-start border-[#111] text-[#111] sm:order-2", faqCategoryColor[f.category])}>{faqCategoryLabel[f.category]}</Badge>
                    <span className="row-start-2 flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-[#111] bg-pop-yellow font-heading font-normal text-[#111] sm:order-1" aria-hidden>
                      Q
                    </span>
                    <span className="row-start-2 mt-1 leading-snug sm:order-3 sm:mt-0">{f.question}</span>
                  </span>
                </AccordionTrigger>
                <AccordionContent className="flex gap-3 border-t p-5 text-base leading-relaxed">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-[#111] bg-pop-pink font-heading text-[#111]" aria-hidden>
                    A
                  </span>
                  <p className="mt-[3px]">{f.answer}</p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        )}
      </div>
    </>
  );
}
