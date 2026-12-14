"use client";

import { Navigation } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { postToApp } from "@/lib/app-bridge";
import { PARK } from "@/lib/content";

const name = encodeURIComponent(PARK.name);
// FN-022 웹 길찾기 주소 (앱에서는 각 지도 앱 URL 스킴으로 바꾼다)
const maps = [
  { app: "kakao", label: "카카오맵", href: `https://map.kakao.com/link/to/${name},${PARK.lat},${PARK.lng}` },
  { app: "naver", label: "네이버 지도", href: `https://map.naver.com/p/directions/-/${PARK.lng},${PARK.lat},${name}/-/transit` },
  { app: "apple", label: "Apple 지도", href: `https://maps.apple.com/?daddr=${PARK.lat},${PARK.lng}&q=${name}` },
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
          <SheetTitle className="font-heading text-xl font-normal">어떤 지도로 열까요?</SheetTitle>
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
                className="flex h-14 items-center justify-between rounded-2xl border px-5 text-base hover:border-brand hover:text-brand"
              >
                {m.label}
                <Navigation className="size-4" aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      </SheetContent>
    </Sheet>
  );
}
