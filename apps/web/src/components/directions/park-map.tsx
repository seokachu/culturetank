"use client";

import { useEffect, useRef, useState } from "react";
import { MapPin } from "lucide-react";
import { PARK } from "@/lib/content";

// FN-021: 카카오맵. 키는 NEXT_PUBLIC_KAKAO_MAP_KEY 환경 변수로 넣고, 카카오 개발자 콘솔에서 사용 도메인을 제한한다.
// 키가 없거나 SDK를 못 불러오면 대체 화면(격자 + 핀)을 그대로 보여 준다.
const KAKAO_KEY = process.env.NEXT_PUBLIC_KAKAO_MAP_KEY;

type KakaoMaps = {
  load: (cb: () => void) => void;
  LatLng: new (lat: number, lng: number) => unknown;
  Map: new (el: HTMLElement, opts: { center: unknown; level: number }) => unknown;
  Marker: new (opts: { position: unknown; map: unknown }) => unknown;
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
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!KAKAO_KEY || !ref.current) return;
    let alive = true;
    loadSdk(KAKAO_KEY)
      .then((maps) => {
        if (!alive || !ref.current) return;
        const center = new maps.LatLng(PARK.lat, PARK.lng);
        const map = new maps.Map(ref.current, { center, level: 4 });
        new maps.Marker({ position: center, map });
        setReady(true);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div
      role="img"
      aria-label={`지도: ${PARK.name}, ${PARK.address}`}
      className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-2xl border bg-muted shadow-pop lg:aspect-auto lg:min-h-[360px]"
    >
      <div ref={ref} className="absolute inset-0" aria-hidden />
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
