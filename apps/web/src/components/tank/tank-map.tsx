"use client";

import Image from "next/image";
import Link from "next/link";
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

/** 위에서 내려다본 탱크 지도. 고른 탱크만 아래에서부터 천연색으로 차오른다. */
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
            className="tank group absolute rounded-full outline-none"
            style={{ left: `${((p.x - p.d / 2) / W) * 100}%`, top: `${((p.y - p.d / 2) / H) * 100}%`, width: `${(p.d / W) * 100}%`, height: `${(p.d / H) * 100}%` }}
          >
            <span className="absolute inset-0 overflow-hidden rounded-full bg-tank">
              <Image src={f.image} alt="" fill sizes="280px" className="object-cover opacity-50 mix-blend-luminosity transition-opacity group-hover:opacity-80" />
              <Image src={f.image} alt="" fill sizes="280px" className="tank-fill object-cover" />
            </span>
            <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-background/90 px-2 py-0.5 text-sm font-bold group-data-[state=active]:bg-primary group-data-[state=active]:text-primary-foreground md:px-3 md:text-lg">
              {f.code}
            </span>
          </Tabs.Trigger>
        );
      })}
    </Tabs.List>
  );
}

// SCR-001 첫 화면 (FN-010)
export function TankHero() {
  return (
    <Tabs.Root defaultValue="T3" className="bg-field">
      <div className="mx-auto grid max-w-[1200px] gap-x-12 px-4 pt-8 pb-10 md:px-6 lg:grid-cols-[minmax(0,9fr)_minmax(0,11fr)] lg:grid-rows-[auto_1fr] lg:pt-12 lg:pb-12">
        <h1 className="text-title text-[clamp(2.4rem,12vw,5rem)] leading-[1.12] lg:text-[clamp(3.5rem,5.2vw,4.5rem)]">
          <span className="sr-only">문화비축기지, </span>
          석유를 비우고
          <br />
          문화를 담았어요
        </h1>
        <TankList className="mt-8 lg:row-span-2 lg:mt-0 lg:self-center" />
        <div className="mt-8 min-h-40 lg:self-end">
          {facilities.map((f) => (
            <Tabs.Content key={f.code} value={f.code} className="rounded-sm outline-offset-4 focus-visible:outline-2 focus-visible:outline-brand">
              <h2 className="font-sans text-2xl font-bold md:text-3xl">{f.name}</h2>
              <p className="mt-3 max-w-[28em] text-[17px] leading-relaxed">{f.lead}</p>
              <Link
                href={`/park-info#${f.code}`}
                className="mt-5 inline-flex h-12 items-center rounded-full bg-primary px-6 font-semibold text-primary-foreground hover:bg-brand-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                {f.code} 둘러보기
              </Link>
            </Tabs.Content>
          ))}
        </div>
      </div>
    </Tabs.Root>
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
      className="grid items-center gap-8 lg:grid-cols-[6fr_5fr] lg:gap-14"
    >
      <div className="rounded-2xl bg-field p-4 md:p-8">
        <TankList />
      </div>
      <div className="lg:min-h-80">
        {facilities.map((f) => (
          <Tabs.Content key={f.code} value={f.code} className="rounded-sm outline-offset-8 focus-visible:outline-2 focus-visible:outline-brand">
            <h2 className="font-sans text-3xl leading-tight font-bold md:text-4xl">
              {f.code}
              <br />
              {f.name}
            </h2>
            <p className="mt-5 text-lg leading-relaxed font-semibold">{f.lead}</p>
            <p className="mt-3 max-w-[34em] leading-relaxed text-muted-foreground">{f.body}</p>
          </Tabs.Content>
        ))}
      </div>
    </Tabs.Root>
  );
}
