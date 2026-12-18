"use client";

import Image from "next/image";
import { useRef, useSyncExternalStore, useState } from "react";
import { Tabs } from "radix-ui";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { PARK_VIEW, ParkGround } from "@/components/tank/park-ground";
import { facilities } from "@/lib/content";

// 바탕 그림과 같은 좌표: x·y는 원의 중심, d는 지름
const layout: Record<string, { x: number; y: number; d: number }> = {
  T0: { x: 364, y: 284, d: 86 },
  T1: { x: 192, y: 196, d: 60 },
  T2: { x: 240, y: 141, d: 64 },
  T3: { x: 312, y: 119, d: 62 },
  T4: { x: 381, y: 139, d: 62 },
  T5: { x: 449, y: 152, d: 62 },
  T6: { x: 285, y: 211, d: 64 },
};
const { x: X, y: Y, w: W, h: H } = PARK_VIEW;

/** 위에서 내려다본 공원 지도. 고른 탱크는 커지고 이름표가 노랗게 바뀐다. */
function TankList({ onPick }: { onPick: (code: string) => void }) {
  return (
    <Tabs.List aria-label="공간 고르기" className="surface relative aspect-[478/402] w-full self-start rounded-2xl border border-foreground shadow-pop">
      <ParkGround />
      {facilities.map((f) => {
        const p = layout[f.code];
        return (
          <Tabs.Trigger
            key={f.code}
            value={f.code}
            aria-label={`${f.code} ${f.name}`}
            onClick={() => onPick(f.code)}
            className="group absolute rounded-full border bg-white max-md:after:absolute max-md:after:-inset-1.5 max-md:after:rounded-full shadow-[4px_4px_0_#111] transition-transform outline-none hover:-rotate-6 hover:scale-105 data-[state=active]:z-10 data-[state=active]:scale-114 max-md:border-2 max-md:shadow-[2px_2px_0_#111] focus-visible:focus-pop"
            style={{ left: `${((p.x - p.d / 2 - X) / W) * 100}%`, top: `${((p.y - p.d / 2 - Y) / H) * 100}%`, width: `${(p.d / W) * 100}%`, height: `${(p.d / H) * 100}%` }}
          >
            <span className="absolute inset-0 overflow-hidden rounded-full">
              <Image src={f.image} alt="" fill sizes="160px" className="object-cover" />
            </span>
            <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#111] bg-white px-1.5 font-heading text-[13px] leading-snug text-[#111] group-data-[state=active]:bg-pop-yellow max-md:border-2 md:px-3 md:text-xl">
              {f.code}
            </span>
          </Tabs.Trigger>
        );
      })}
    </Tabs.List>
  );
}

const codes = facilities.map((f) => f.code);
function subscribeHash(cb: () => void) {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
}

// 지도와 설명이 나란히 놓이지 않는 화면(lg 미만)에서는 설명을 아래에서 올라오는 창으로 보여 준다
const SHEET_QUERY = "(max-width: 1023px)";
function subscribeMedia(cb: () => void) {
  const m = window.matchMedia(SHEET_QUERY);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
}

/** 띠 안에서 카드 가운데의 가로 위치 (띠 스크롤 기준) */
function cardCenter(track: HTMLElement, card: HTMLElement) {
  const t = track.getBoundingClientRect();
  const c = card.getBoundingClientRect();
  return c.left - t.left + track.scrollLeft + c.width / 2;
}

/** 모바일: 아래에서 올라오는 창. 옆으로 넘기면 다음 탱크로 바뀌고 지도에서도 같이 골라진다 */
function TankSheet({ open, value, onOpenChange, onSwipe }: { open: boolean; value: string; onOpenChange: (v: boolean) => void; onSwipe: (code: string) => void }) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const current = facilities.find((f) => f.code === value) ?? facilities[0];

  // 창이 열릴 때 고른 탱크 카드에서 바로 시작한다
  const attach = (el: HTMLDivElement | null) => {
    trackRef.current = el;
    const card = el?.querySelector<HTMLElement>(`[data-code="${value}"]`);
    if (el && card) el.scrollLeft = cardCenter(el, card) - el.clientWidth / 2;
  };

  function onScroll() {
    const track = trackRef.current;
    if (!track) return;
    const center = track.scrollLeft + track.clientWidth / 2;
    let best = value;
    let dist = Infinity;
    track.querySelectorAll<HTMLElement>("[data-code]").forEach((card) => {
      const d = Math.abs(cardCenter(track, card) - center);
      if (d < dist) [dist, best] = [d, card.dataset.code!];
    });
    if (best !== value) onSwipe(best);
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="max-h-[88dvh] gap-0 overflow-y-auto rounded-t-[28px] border-t-3 border-foreground bg-background pt-3 pb-[max(env(safe-area-inset-bottom),18px)]">
        <div aria-hidden className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-foreground/25" />
        <SheetTitle className="sr-only">
          {current.code} {current.name}
        </SheetTitle>
        <SheetDescription className="sr-only">옆으로 넘기면 다른 공간을 볼 수 있어요.</SheetDescription>
        <div ref={attach} onScroll={onScroll} className="flex snap-x snap-mandatory gap-3 overflow-x-auto px-[18px] pt-2 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {facilities.map((f) => (
            <article key={f.code} data-code={f.code} className="box flex w-[calc(100%-28px)] shrink-0 snap-center flex-col overflow-hidden">
              <div className="relative aspect-[4/3] border-b">
                <Image src={f.image} alt="" fill sizes="90vw" className="object-cover" />
              </div>
              <div className="p-5">
                <h2 className="text-3xl">
                  {f.code} {f.name}
                </h2>
                <p className="mt-2.5 text-[17px] leading-relaxed font-bold">{f.lead}</p>
                <p className="mt-2 leading-relaxed text-muted-foreground">{f.body}</p>
              </div>
            </article>
          ))}
        </div>
        {/* 지금 몇 번째 탱크인지 (넘길 수 있다는 표시) */}
        <div aria-hidden className="flex justify-center gap-1.5">
          {facilities.map((f) => (
            <span key={f.code} className={cn("h-2 rounded-full border border-foreground transition-all", f.code === value ? "w-6 bg-pop-yellow" : "w-2 bg-white")} />
          ))}
        </div>
      </SheetContent>
    </Sheet>
  );
}

// SCR-011 공원안내 (FN-020). 주소의 #T3 으로 바로 열 수 있다.
export function TankGuide() {
  const hash = useSyncExternalStore(subscribeHash, () => window.location.hash.slice(1), () => "");
  const useSheet = useSyncExternalStore(subscribeMedia, () => window.matchMedia(SHEET_QUERY).matches, () => false);
  const [picked, setPicked] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const value = picked ?? (codes.includes(hash) ? hash : "T0");

  const select = (v: string) => {
    setPicked(v);
    window.history.replaceState(window.history.state, "", `#${v}`);
  };

  return (
    <Tabs.Root value={value} onValueChange={select} className="relative grid gap-6 lg:grid-cols-[17fr_10fr] lg:gap-9">
      {/* #T3으로 들어오면 지도 위쪽으로 스크롤되도록 하는 기준점 */}
      {codes.map((c) => (
        <span key={c} id={c} aria-hidden className="absolute top-0 scroll-mt-24" />
      ))}
      <TankList onPick={() => useSheet && setSheetOpen(true)} />
      {facilities.map((f) => (
        // 누르자마자 보이도록 고르지 않은 곳의 사진도 처음에 미리 받아 둔다 (forceMount + eager)
        // 모바일은 지도 아래 설명 대신 TankSheet로 보여 준다
        <Tabs.Content key={f.code} value={f.code} forceMount className="box flex flex-col overflow-hidden outline-none focus-visible:focus-pop data-[state=inactive]:hidden max-lg:hidden">
          <div className="relative min-h-56 flex-1 border-b">
            <Image src={f.image} alt="" fill sizes="480px" loading="eager" fetchPriority={f.code === value ? "high" : "low"} decoding="sync" className="object-cover" />
          </div>
          <div className="p-5 md:p-7">
            <h2 className="text-4xl md:text-5xl">
              {f.code} {f.name}
            </h2>
            <p className="mt-3.5 text-lg leading-relaxed font-bold">{f.lead}</p>
            <p className="mt-2 leading-relaxed text-muted-foreground">{f.body}</p>
          </div>
        </Tabs.Content>
      ))}
      {useSheet && <p className="text-center font-semibold text-muted-foreground">탱크를 누르면 사진과 설명이 나와요</p>}
      {useSheet && <TankSheet open={sheetOpen} value={value} onOpenChange={setSheetOpen} onSwipe={select} />}
    </Tabs.Root>
  );
}
