import { Pin } from "lucide-react";

/** 상단 고정 공지 표시 (로고 색 원 + 압정) */
export function PinBadge() {
  return (
    <span role="img" aria-label="고정 공지" title="고정 공지" className="-my-1 inline-flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-[#111] bg-[#ac0b3d] text-white">
      <Pin className="size-4 rotate-45 fill-current" strokeWidth={2.5} aria-hidden />
    </span>
  );
}
