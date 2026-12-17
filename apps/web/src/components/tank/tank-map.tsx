"use client";

import Image from "next/image";
import { useSyncExternalStore, useState } from "react";
import { Tabs } from "radix-ui";
import { facilities } from "@/lib/content";
import { cn } from "@/lib/utils";

// 리플렛 지도의 실제 배치를 따른 위치 (650 x 500 좌표, x·y는 원의 중심, d는 지름)
const layout: Record<string, { x: number; y: number; d: number }> = {
  T0: { x: 400, y: 370, d: 250 },
  T1: { x: 70, y: 215, d: 110 },
  T2: { x: 165, y: 100, d: 130 },
  T3: { x: 310, y: 70, d: 136 },
  T4: { x: 452, y: 105, d: 126 },
  T5: { x: 575, y: 205, d: 130 },
  T6: { x: 212, y: 272, d: 154 },
};
const W = 650;
const H = 500;

/** 위에서 내려다본 탱크 지도. 고른 탱크는 커지고 이름표가 노랗게 바뀐다. */
function TankList({ className }: { className?: string }) {
  return (
    <Tabs.List aria-label="공간 고르기" className={cn("relative aspect-[650/500] w-full", className)}>
      {facilities.map((f) => {
        const p = layout[f.code];
        return (
          <Tabs.Trigger
            key={f.code}
            value={f.code}
            aria-label={`${f.code} ${f.name}`}
            className="group absolute rounded-full border shadow-pop transition-transform outline-none hover:-rotate-6 data-[state=active]:z-10 data-[state=active]:scale-108 focus-visible:ring-4 focus-visible:ring-ring"
            style={{ left: `${((p.x - p.d / 2) / W) * 100}%`, top: `${((p.y - p.d / 2) / H) * 100}%`, width: `${(p.d / W) * 100}%`, height: `${(p.d / H) * 100}%` }}
          >
            <span className="absolute inset-0 overflow-hidden rounded-full">
              <Image src={f.image} alt="" fill sizes="280px" className="object-cover" />
            </span>
            <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#111] bg-white px-2 font-heading text-sm text-[#111] group-data-[state=active]:bg-pop-yellow md:px-3 md:text-xl">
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

// SCR-011 공원안내 (FN-020). 주소의 #T3 으로 바로 열 수 있다.
export function TankGuide() {
  const hash = useSyncExternalStore(subscribeHash, () => window.location.hash.slice(1), () => "");
  const [picked, setPicked] = useState<string | null>(null);
  const value = picked ?? (codes.includes(hash) ? hash : "T0");

  return (
    <Tabs.Root
      value={value}
      onValueChange={(v) => {
        setPicked(v);
        window.history.replaceState(window.history.state, "", `#${v}`);
      }}
      className="relative grid items-center gap-8 lg:grid-cols-[6fr_5fr] lg:gap-14"
    >
      {/* #T3으로 들어오면 지도 위쪽으로 스크롤되도록 하는 기준점 */}
      {codes.map((c) => (
        <span key={c} id={c} aria-hidden className="absolute top-0 scroll-mt-24" />
      ))}
      <div className="surface rounded-2xl border border-foreground bg-pop-mint p-5 shadow-pop md:p-10">
        <TankList />
      </div>
      <div className="lg:min-h-80">
        {facilities.map((f) => (
          <Tabs.Content key={f.code} value={f.code} className="rounded-sm outline-offset-8 focus-visible:outline-2 focus-visible:outline-brand">
            <h2 className="text-[clamp(2.4rem,4.6vw,4rem)] leading-[1.06]">
              {f.code}
              <br />
              {f.name}
            </h2>
            <p className="mt-5 text-xl leading-relaxed font-bold">{f.lead}</p>
            <p className="mt-3 max-w-[34em] leading-relaxed text-muted-foreground">{f.body}</p>
          </Tabs.Content>
        ))}
      </div>
    </Tabs.Root>
  );
}
