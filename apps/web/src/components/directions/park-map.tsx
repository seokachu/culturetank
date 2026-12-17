"use client";

import { useEffect, useRef, useState } from "react";
import { MapPin, Minus, Plus } from "lucide-react";
import { PARK } from "@/lib/content";

// FN-021: 카카오맵. 키는 NEXT_PUBLIC_KAKAO_MAP_KEY 환경 변수로 넣고, 카카오 개발자 콘솔에서 사용 도메인을 제한한다.
// 키가 없거나 SDK를 못 불러오면 대체 화면(격자 + 핀)을 그대로 보여 준다.
const KAKAO_KEY = process.env.NEXT_PUBLIC_KAKAO_MAP_KEY;

// 카카오맵 확대 단계: 1이 가장 크고 14가 가장 넓다
const MIN_LEVEL = 1;
const MAX_LEVEL = 14;
const START_LEVEL = 4;

type KakaoMap = { getLevel: () => number; setLevel: (level: number, opts?: { animate: boolean }) => void };
type KakaoMaps = {
  load: (cb: () => void) => void;
  LatLng: new (lat: number, lng: number) => unknown;
  Map: new (el: HTMLElement, opts: { center: unknown; level: number }) => KakaoMap;
  Marker: new (opts: { position: unknown; map: unknown }) => unknown;
  event: { addListener: (target: unknown, type: string, handler: () => void) => void };
};
declare global {
  interface Window {
    kakao?: { maps: KakaoMaps };
  }
}

let sdkPromise: Promise<KakaoMaps> | null = null;
function loadSdk(key: string) {
  sdkPromise ??= new Promise<KakaoMaps>((resolve, reject) => {
    const done = () => window.kakao!.maps.load(() => resolve(window.kakao!.maps));
    if (window.kakao?.maps) return done();
    const s = document.createElement("script");
    s.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${encodeURIComponent(key)}&autoload=false`;
    s.async = true;
    s.onload = done;
    s.onerror = () => {
      sdkPromise = null;
      reject(new Error("kakao sdk"));
    };
    document.head.appendChild(s);
  });
  return sdkPromise;
}

export function ParkMap() {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<KakaoMap>(null);
  const [ready, setReady] = useState(false);
  const [level, setLevel] = useState(START_LEVEL);

  useEffect(() => {
    if (!KAKAO_KEY || !ref.current) return;
    let alive = true;
    loadSdk(KAKAO_KEY)
      .then((maps) => {
        if (!alive || !ref.current) return;
        const center = new maps.LatLng(PARK.lat, PARK.lng);
        const map = new maps.Map(ref.current, { center, level: START_LEVEL });
        new maps.Marker({ position: center, map });
        // 휠·두 손가락으로 바꿔도 버튼의 끝 단계 표시를 맞춘다
        maps.event.addListener(map, "zoom_changed", () => setLevel(map.getLevel()));
        mapRef.current = map;
        setReady(true);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const zoom = (step: number) => {
    const map = mapRef.current;
    if (map) map.setLevel(Math.min(MAX_LEVEL, Math.max(MIN_LEVEL, map.getLevel() + step)), { animate: true });
  };
  const zoomButton =
    "grid size-11 place-items-center hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-[#111] aria-disabled:cursor-not-allowed aria-disabled:bg-card aria-disabled:text-muted-foreground/40";

  return (
    <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-2xl border bg-muted shadow-pop lg:aspect-auto lg:min-h-[360px]"
    >
      <div role="img" aria-label={`지도: ${PARK.name}, ${PARK.address}`} className="absolute inset-0 isolate">
        <div ref={ref} className="size-full" aria-hidden />
      </div>
      {ready && (
        <div role="group" aria-label="지도 확대와 축소" className="absolute top-1/2 right-3 z-10 flex -translate-y-1/2 flex-col divide-y overflow-hidden rounded-full border bg-card">
          <button type="button" aria-label="지도 확대" aria-disabled={level <= MIN_LEVEL} onClick={() => zoom(-1)} className={zoomButton}>
            <Plus className="size-5" strokeWidth={3} />
          </button>
          <button type="button" aria-label="지도 축소" aria-disabled={level >= MAX_LEVEL} onClick={() => zoom(1)} className={zoomButton}>
            <Minus className="size-5" strokeWidth={3} />
          </button>
        </div>
      )}
      {!ready && (
        <>
          <div
            className="absolute inset-0 opacity-40"
            style={{
              backgroundImage:
                "linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)",
              backgroundSize: "32px 32px",
            }}
            aria-hidden
          />
          <div className="relative flex flex-col items-center gap-2">
            <span className="flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg">
              <MapPin className="size-7" />
            </span>
            <span className="rounded-full bg-background px-4 py-1.5 text-sm font-semibold shadow">{PARK.name}</span>
          </div>
        </>
      )}
    </div>
  );
}
