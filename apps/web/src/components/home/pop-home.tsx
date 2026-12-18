"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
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

// 900px 이하에서는 아래 카드가 옆으로 넘기는 띠가 된다 (home.css .show-track)
const SWIPE_QUERY = "(max-width: 900px)";

/** 띠 안에서 카드 가운데의 가로 위치 (띠 스크롤 기준) */
function cardCenter(track: HTMLElement, card: HTMLElement) {
  const t = track.getBoundingClientRect();
  const c = card.getBoundingClientRect();
  return c.left - t.left + track.scrollLeft + c.width / 2;
}

/** T0~T6 고르기 (FN-010). 화살표 키 이동은 Radix Tabs가 처리하고, 모바일은 카드를 손으로 넘겨도 고른 탱크가 바뀐다. */
export function PopTankPicker() {
  const [value, setValue] = useState(facilities[0].code);
  const pickRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const fromSwipe = useRef(false);

  // 고른 탱크 동그라미가 위 줄에서 보이도록 옆으로 옮긴다 (세로 스크롤은 건드리지 않음)
  useEffect(() => {
    const pick = pickRef.current;
    const btn = pick?.querySelector<HTMLElement>(`[data-code="${value}"]`);
    if (pick && btn && pick.scrollWidth > pick.clientWidth) {
      pick.scrollTo({ left: btn.offsetLeft - (pick.clientWidth - btn.offsetWidth) / 2, behavior: "smooth" });
    }
    // 동그라미를 눌러 바꿨으면 아래 카드도 그 탱크로 넘긴다
    const track = trackRef.current;
    if (fromSwipe.current) fromSwipe.current = false;
    else if (track && window.matchMedia(SWIPE_QUERY).matches) {
      const card = track.querySelector<HTMLElement>(`[data-code="${value}"]`);
      if (card) track.scrollTo({ left: cardCenter(track, card) - track.clientWidth / 2, behavior: "smooth" });
    }
  }, [value]);

  // 카드를 넘기면 가운데에 온 카드의 탱크를 고른다
  function onScroll() {
    const track = trackRef.current;
    if (!track || !window.matchMedia(SWIPE_QUERY).matches) return;
    const center = track.scrollLeft + track.clientWidth / 2;
    let best = value;
    let dist = Infinity;
    track.querySelectorAll<HTMLElement>("[data-code]").forEach((card) => {
      const d = Math.abs(cardCenter(track, card) - center);
      if (d < dist) [dist, best] = [d, card.dataset.code!];
    });
    if (best !== value) {
      fromSwipe.current = true;
      setValue(best);
    }
  }

  return (
    <Tabs.Root value={value} onValueChange={setValue}>
      <Tabs.List ref={pickRef} aria-label="탱크 고르기" className="pick">
        {facilities.map((f) => (
          <Tabs.Trigger key={f.code} value={f.code} data-code={f.code} aria-label={`${f.code} ${f.name}`}>
            <Image src={f.image} alt="" fill sizes="180px" className="object-cover" />
            <b className="han">{f.code}</b>
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      <div ref={trackRef} className="show-track" onScroll={onScroll}>
        {facilities.map((f, i) => (
          <Tabs.Content key={f.code} value={f.code} data-code={f.code} forceMount className="show" style={{ background: `var(--pop-${colors[i]})` }}>
            <div className="show-pic">
              {/* 숨어 있는 탱크 사진도 미리 받아 두어, 동그라미를 누르면 바로 바뀌게 한다 */}
              <Image src={f.image} alt="" fill loading="eager" sizes="(min-width: 900px) 660px, 90vw" className="object-cover" />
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
      </div>
    </Tabs.Root>
  );
}
