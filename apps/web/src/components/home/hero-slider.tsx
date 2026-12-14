"use client";

import Image from "next/image";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

const slides = [
  { src: "/images/terrace_1_big.jpg", title: ["석유 대신", "문화를 채운 공원"], text: "40년 닫혀 있던 석유비축기지의 새 이름" },
  { src: "/images/terrace_3_big.jpg", title: ["탱크가 무대가 되는", "겨울 밤"], text: "T2 공연장에서 열리는 탱크 속 음악회" },
  { src: "/images/terrace_4_big.jpg", title: ["매봉산으로 이어지는", "둘레길 산책"], text: "탱크 뒤편 숲길에서 만나는 박새와 딱따구리" },
];

const REDUCED = "(prefers-reduced-motion: reduce)";
function subscribeReducedMotion(cb: () => void) {
  const m = window.matchMedia(REDUCED);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
}

// FN-010 메인 비주얼: 5초 자동 재생, 정지·이전·다음, 마우스·포커스 시 멈춤, reduced-motion 존중
export function HeroSlider() {
  const [index, setIndex] = useState(0);
  const [hovering, setHovering] = useState(false);
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED).matches,
    () => false,
  );
  // 사용자가 직접 누르기 전에는 reduced-motion 설정을 따른다
  const [userPlaying, setUserPlaying] = useState<boolean | null>(null);
  const playing = userPlaying ?? !reducedMotion;
  const setPlaying = (fn: (p: boolean) => boolean) => setUserPlaying(fn(playing));

  const go = useCallback((d: number) => setIndex((i) => (i + d + slides.length) % slides.length), []);

  useEffect(() => {
    if (!playing || hovering) return;
    const t = setInterval(() => go(1), 5000);
    return () => clearInterval(t);
  }, [playing, hovering, go]);

  const ctrl =
    "inline-flex size-11 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur hover:bg-black/60 focus-visible:outline-2 focus-visible:outline-white";

  return (
    <section
      aria-roledescription="carousel"
      aria-label="공원 소개"
      className="relative overflow-hidden rounded-[24px_0_24px_24px]"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocus={() => setHovering(true)}
      onBlur={() => setHovering(false)}
    >
      <div className="relative h-[360px] md:h-[460px]">
        {slides.map((s, i) => (
          <div
            key={s.src}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} / ${slides.length}`}
            aria-hidden={i !== index}
            className={`absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none ${i === index ? "opacity-100" : "opacity-0"}`}
          >
            <Image src={s.src} alt="" fill priority={i === 0} sizes="(min-width: 1200px) 1200px, 100vw" className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
            <div className="absolute bottom-16 left-0 p-6 text-white md:bottom-6 md:p-10">
              <h2 className="text-[32px] leading-tight md:text-5xl">
                {s.title[0]}
                <br />
                {s.title[1]}
              </h2>
              <p className="mt-2 text-sm opacity-90 md:text-base">{s.text}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="absolute right-4 bottom-4 flex items-center gap-1.5 md:right-6 md:bottom-6">
        <span className="mr-1 rounded-full bg-black/40 px-3 py-1 text-sm text-white tabular-nums" aria-live={playing ? "off" : "polite"}>
          {index + 1} / {slides.length}
        </span>
        <button type="button" className={ctrl} onClick={() => go(-1)} aria-label="이전 슬라이드">
          <ChevronLeft className="size-5" />
        </button>
        <button type="button" className={ctrl} onClick={() => setPlaying((p) => !p)} aria-label={playing ? "자동 넘김 정지" : "자동 넘김 재생"}>
          {playing ? <Pause className="size-5" /> : <Play className="size-5" />}
        </button>
        <button type="button" className={ctrl} onClick={() => go(1)} aria-label="다음 슬라이드">
          <ChevronRight className="size-5" />
        </button>
      </div>
    </section>
  );
}
