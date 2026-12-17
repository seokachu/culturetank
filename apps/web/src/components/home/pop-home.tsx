"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Pause, Play } from "lucide-react";
import { Tabs } from "radix-ui";
import { facilities } from "@/lib/content";

const words = "석유 나가고 ✦ 문화 들어왔다 ✦ 공연 ✦ 전시 ✦ 장터 ✦ 야외 영화 ✦ 탱크 구경 ✦";

/** 흐르는 띠 글자. 계속 움직이는 요소라 멈춤 버튼을 함께 둔다. */
export function PopBand() {
  const [paused, setPaused] = useState(false);
  return (
    <div className="band" data-paused={paused}>
      <div className="band-track han" aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <span key={i}>{words}</span>
        ))}
      </div>
      <button type="button" onClick={() => setPaused((v) => !v)} aria-label={paused ? "흐르는 글자 재생" : "흐르는 글자 멈춤"}>
        {paused ? <Play className="size-5" /> : <Pause className="size-5" />}
      </button>
    </div>
  );
}

const colors = ["pink", "blue", "orange", "mint", "yellow", "pink", "blue"];

/** T0~T6 고르기 (FN-010). 화살표 키 이동은 Radix Tabs가 처리한다. */
export function PopTankPicker() {
  return (
    <Tabs.Root defaultValue="T2">
      <Tabs.List aria-label="탱크 고르기" className="pick">
        {facilities.map((f) => (
          <Tabs.Trigger key={f.code} value={f.code} aria-label={`${f.code} ${f.name}`}>
            <Image src={f.image} alt="" fill sizes="180px" className="object-cover" />
            <b className="han">{f.code}</b>
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {facilities.map((f, i) => (
        <Tabs.Content key={f.code} value={f.code} className="show" style={{ background: `var(--pop-${colors[i]})` }}>
          <div className="show-pic">
            <Image src={f.image} alt="" fill sizes="(min-width: 900px) 660px, 100vw" className="object-cover" />
          </div>
          <div className="show-text">
            <h3 className="han">
              {f.code} {f.name}
            </h3>
            <p>{f.lead}</p>
            <Link href={`/park-info#${f.code}`} className="pill pill-white">
              {f.code} 자세히 보기
            </Link>
          </div>
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}
