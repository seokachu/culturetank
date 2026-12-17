"use client";

import Image from "next/image";
import { useSyncExternalStore, useState } from "react";
import { Tabs } from "radix-ui";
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
function TankList() {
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
            className="group absolute rounded-full border bg-white max-md:after:absolute max-md:after:-inset-1.5 max-md:after:rounded-full shadow-[4px_4px_0_#111] transition-transform outline-none hover:-rotate-6 hover:scale-105 data-[state=active]:z-10 data-[state=active]:scale-114 max-md:border-2 max-md:shadow-[2px_2px_0_#111] focus-visible:ring-4 focus-visible:ring-ring"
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
      className="relative grid gap-6 lg:grid-cols-[17fr_10fr] lg:gap-9"
    >
      {/* #T3으로 들어오면 지도 위쪽으로 스크롤되도록 하는 기준점 */}
      {codes.map((c) => (
        <span key={c} id={c} aria-hidden className="absolute top-0 scroll-mt-24" />
      ))}
      <TankList />
      {facilities.map((f) => (
        // 누르자마자 보이도록 고르지 않은 곳의 사진도 처음에 미리 받아 둔다 (forceMount + eager)
        <Tabs.Content key={f.code} value={f.code} forceMount className="box flex flex-col overflow-hidden outline-offset-4 focus-visible:outline-3 focus-visible:outline-ring data-[state=inactive]:hidden">
          <div className="relative min-h-56 flex-1 border-b max-lg:aspect-[4/3]">
            <Image src={f.image} alt="" fill sizes="(min-width: 1024px) 480px, 100vw" loading="eager" fetchPriority={f.code === value ? "high" : "low"} decoding="sync" className="object-cover" />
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
    </Tabs.Root>
  );
}
