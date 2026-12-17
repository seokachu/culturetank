"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { faqCategoryKeys, faqCategoryLabel, type FaqCategoryKey } from "@/lib/labels";
import { ApiError, api } from "@/lib/api-client";
import { cn } from "@/lib/utils";

type Faq = { id: number; category: FaqCategoryKey; question: string; answer: string; sortOrder: number };

// FN-093 FAQ 등록·수정·삭제·순서 변경 (끌어서 놓기 대신 위·아래 버튼)
export function FaqManager({ initial }: { initial: Faq[] }) {
  const [items, setItems] = useState(initial);
  const [category, setCategory] = useState<FaqCategoryKey>("USAGE");
  const [editing, setEditing] = useState<Faq | "new" | null>(null);
  const list = items.filter((f) => f.category === category);

  const fail = (e: unknown) => toast.error(e instanceof ApiError ? e.message : "잠시 후 다시 시도해 주세요");

  async function move(id: number, d: -1 | 1) {
    const idx = list.findIndex((f) => f.id === id);
    const target = list[idx + d];
    if (!target) return;
    const before = items;
    setItems((all) => {
      const a = [...all];
      const i = a.findIndex((f) => f.id === id);
      const j = a.findIndex((f) => f.id === target.id);
      [a[i], a[j]] = [a[j], a[i]];
      return a;
    });
    try {
      await api(`/api/admin/faqs/${id}/move`, { method: "POST", body: { direction: d === -1 ? "up" : "down" } });
    } catch (e) {
      setItems(before);
      fail(e);
    }
  }

  async function remove(f: Faq) {
    if (!confirmDelete(f)) return;
    try {
      await api(`/api/admin/faqs/${f.id}`, { method: "DELETE" });
      setItems((all) => all.filter((x) => x.id !== f.id));
      toast("삭제했어요");
    } catch (e) {
      fail(e);
    }
  }

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const body = { category: f.get("category") as FaqCategoryKey, question: String(f.get("question")), answer: String(f.get("answer")) };
    try {
      if (editing === "new") {
        const created = await api<Faq>("/api/admin/faqs", { method: "POST", body });
        setItems((all) => [...all, created]);
      } else if (editing) {
        const updated = await api<Faq>(`/api/admin/faqs/${editing.id}`, { method: "PATCH", body });
        setItems((all) => all.map((x) => (x.id === updated.id ? updated : x)));
      }
      setCategory(body.category);
      toast.success("저장했어요");
      setEditing(null);
    } catch (err) {
      fail(err);
    }
  }

  const current = editing === "new" ? null : editing;

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {faqCategoryKeys.map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={category === c}
            onClick={() => setCategory(c)}
            className={cn("h-10 rounded-full border px-4 text-sm", category === c ? "bg-primary text-primary-foreground" : "hover:bg-accent hover:text-accent-foreground")}
          >
            {faqCategoryLabel[c]} {items.filter((f) => f.category === c).length}
          </button>
        ))}
        <Button className="ml-auto h-10 rounded-full" onClick={() => setEditing("new")}>
          <Plus /> FAQ 등록
        </Button>
      </div>

      <ol className="divide-y rounded-2xl border bg-card">
        {list.map((f, i) => (
          <li key={f.id} className="flex items-start gap-3 p-4">
            <span className="mt-0.5 w-6 text-center text-sm text-muted-foreground tabular-nums">{i + 1}</span>
            <div className="min-w-0 flex-1">
              <p className="font-medium">{f.question}</p>
              <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{f.answer}</p>
            </div>
            <div className="flex shrink-0 gap-1">
              <Button variant="ghost" size="icon" aria-label={`${i + 1}번 위로`} disabled={i === 0} onClick={() => move(f.id, -1)}>
                <ArrowUp />
              </Button>
              <Button variant="ghost" size="icon" aria-label={`${i + 1}번 아래로`} disabled={i === list.length - 1} onClick={() => move(f.id, 1)}>
                <ArrowDown />
              </Button>
              <Button variant="ghost" size="icon" aria-label="수정" onClick={() => setEditing(f)}>
                <Pencil />
              </Button>
              <Button variant="ghost" size="icon" aria-label="삭제" className="text-destructive" onClick={() => remove(f)}>
                <Trash2 />
              </Button>
            </div>
          </li>
        ))}
      </ol>

      <Dialog open={editing !== null} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing === "new" ? "FAQ 등록" : "FAQ 수정"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={save} className="space-y-4" key={current?.id ?? "new"}>
            <div>
              <Label htmlFor="faq-category" className="mb-2">분류</Label>
              <select id="faq-category" name="category" defaultValue={current?.category ?? category} className="h-11 w-full rounded-lg border border-input bg-background px-3">
                {faqCategoryKeys.map((c) => (
                  <option key={c} value={c}>
                    {faqCategoryLabel[c]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="faq-q" className="mb-2">질문 (최대 200자)</Label>
              <Input id="faq-q" name="question" maxLength={200} defaultValue={current?.question} className="h-11" />
            </div>
            <div>
              <Label htmlFor="faq-a" className="mb-2">답변 (최대 2000자)</Label>
              <Textarea id="faq-a" name="answer" maxLength={2000} rows={6} defaultValue={current?.answer} />
            </div>
            <DialogFooter>
              <Button type="submit" className="h-11 rounded-full px-6">저장</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

// 간단한 확인 (목록에서 여러 번 지울 수 있어 Modal 대신 브라우저 확인 창)
function confirmDelete(f: Faq) {
  return window.confirm(`"${f.question}" 질문을 삭제할까요?`);
}
