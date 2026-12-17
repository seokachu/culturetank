"use client";

import { Navigation } from "lucide-react";
import { KakaoMapIcon, NaverMapIcon, TmapIcon } from "@/components/directions/map-app-icons";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { postToApp } from "@/lib/app-bridge";
import { PARK } from "@/lib/content";

const name = encodeURIComponent(PARK.name);
// FN-022 웹 길찾기 주소 (앱에서는 각 지도 앱 URL 스킴으로 바꾼다)
const maps = [
  { app: "kakao", label: "카카오맵", icon: KakaoMapIcon, href: `https://map.kakao.com/link/to/${name},${PARK.lat},${PARK.lng}` },
  { app: "naver", label: "네이버 지도", icon: NaverMapIcon, href: `https://map.naver.com/p/directions/-/${PARK.lng},${PARK.lat},${name}/-/transit` },
  // 티맵은 웹 길찾기가 없어, 휴대폰에서 앱을 여는 티맵 공식 연결 주소를 쓴다
  { app: "tmap", label: "티맵", icon: TmapIcon, note: "휴대폰에서만 열려요", href: `https://www.tmap.co.kr/tmap2/mobile/route.jsp?name=${name}&lat=${PARK.lat}&lon=${PARK.lng}` },
];

export function DirectionsSheet() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button className="h-12 w-full rounded-full text-base">
          <Navigation /> 길찾기
        </Button>
      </SheetTrigger>
      <SheetContent side="bottom" className="mx-auto max-w-lg rounded-t-3xl pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <SheetHeader>
          <SheetTitle className="text-xl">어떤 지도로 열까요?</SheetTitle>
          <SheetDescription>도착지가 문화비축기지로 채워져 열려요. 출발지는 지도 앱의 현재 위치를 써요.</SheetDescription>
        </SheetHeader>
        <ul className="grid gap-2 px-4">
          {maps.map((m) => (
            <li key={m.label}>
              <a
                href={m.href}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => {
                  // 앱에서는 지도 앱 URL 스킴으로 연다
                  if (postToApp("OPEN_MAP", { app: m.app, name: PARK.name, lat: PARK.lat, lng: PARK.lng })) e.preventDefault();
                }}
                className="flex h-16 items-center gap-3 rounded-2xl border px-4 text-base font-bold hover:bg-accent hover:text-accent-foreground"
              >
                <m.icon />
                <span>{m.label}</span>
                {"note" in m && <span className="hidden text-sm font-medium opacity-70 pointer-fine:inline">{m.note}</span>}
                <Navigation className="ml-auto size-4" aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      </SheetContent>
    </Sheet>
  );
}
