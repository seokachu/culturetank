import { MapPin } from "lucide-react";
import { PARK } from "@/lib/sample-data";

// FN-021: 카카오맵 SDK 연결 전 대체 화면. 키는 NEXT_PUBLIC_KAKAO_MAP_KEY 환경 변수로 넣고 도메인을 제한한다.
// SDK를 못 불러올 때도 이 화면(주소 + 지도 앱 버튼)을 그대로 쓴다.
export function ParkMap() {
  return (
    <div
      role="img"
      aria-label={`지도: ${PARK.name}, ${PARK.address}`}
      className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-[24px_0_24px_24px] bg-muted lg:aspect-auto lg:min-h-[360px]"
    >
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
    </div>
  );
}
