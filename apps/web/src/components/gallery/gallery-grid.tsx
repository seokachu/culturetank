"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { gallery } from "@/lib/content";
import { cn } from "@/lib/utils";

// 손가락으로 이만큼 넘기면 다음(이전) 사진으로 바뀐다
const SWIPE_PX = 50;

export function GalleryGrid() {
  const [open, setOpen] = useState<number | null>(null);
  const [dir, setDir] = useState(0);
  const [drag, setDrag] = useState(0);
  const start = useRef<{ x: number; y: number } | null>(null);
  const go = (d: number) => {
    setDir(d);
    setOpen((i) => (i === null ? i : (i + d + gallery.length) % gallery.length));
  };
  const at = (d: number) => (open === null ? 0 : (open + d + gallery.length) % gallery.length);

  // 모바일: 사진을 손가락으로 끄는 동안 따라 움직이고, 충분히 넘기면 다음 사진으로
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse") return;
    start.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!start.current) return;
    const dx = e.clientX - start.current.x;
    if (Math.abs(dx) > Math.abs(e.clientY - start.current.y)) setDrag(dx);
  };
  const onPointerEnd = () => {
    if (!start.current) return;
    start.current = null;
    if (drag <= -SWIPE_PX) go(1);
    else if (drag >= SWIPE_PX) go(-1);
    setDrag(0);
  };

  return (
    <>
      <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6">
        {gallery.map((g, i) => (
          <li key={g.src} className={i === 0 ? "col-span-2 row-span-2" : ""}>
            <button type="button" onClick={() => (setDir(0), setOpen(i))} className="group block size-full overflow-hidden rounded-2xl border shadow-pop transition-transform hover:-rotate-1" aria-label={`${g.alt} 크게 보기`}>
              <Image src={g.src} alt={g.alt} width={1200} height={800} className="size-full object-cover transition-transform duration-300 group-hover:scale-105" />
            </button>
          </li>
        ))}
      </ul>

      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent
          showCloseButton={false}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") go(-1);
            if (e.key === "ArrowRight") go(1);
          }}
          className="w-max max-w-[95vw] justify-items-center gap-4 border-0 bg-transparent p-0 shadow-none! sm:max-w-[min(1100px,95vw)]"
        >
          {open !== null && (
            <>
              <DialogTitle className="sr-only">{gallery[open].alt}</DialogTitle>
              {/* 사진마다 높이가 조금씩 달라 넘길 때 아래 버튼이 들썩이지 않도록, 같은 크기의 틀에 맞춘다 */}
              <div
                className="relative aspect-[3/2] w-[min(1100px,95vw,calc(78vh*1.5))] touch-pan-y overflow-hidden rounded-2xl bg-[#111] select-none"
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerEnd}
                onPointerCancel={onPointerEnd}
                style={{ transform: drag ? `translateX(${drag}px) rotate(${drag / 60}deg)` : undefined, transition: drag ? "none" : "transform 0.2s" }}
              >
                <Image
                  key={open}
                  src={gallery[open].src}
                  alt={gallery[open].alt}
                  fill
                  sizes="(min-width: 1100px) 1100px, 95vw"
                  draggable={false}
                  className={cn("pointer-events-none object-cover", dir > 0 && "animate-in slide-in-from-right-10", dir < 0 && "animate-in slide-in-from-left-10")}
                />
              </div>
              {/* 넘기자마자 보이도록 앞뒤 사진을 미리 받아 둔다 */}
              {[-1, 1].map((d) => (
                <Image key={d} src={gallery[at(d)].src} alt="" fill sizes="(min-width: 1100px) 1100px, 95vw" loading="eager" className="hidden" aria-hidden />
              ))}
              <div className="flex items-center justify-center gap-3">
                <button type="button" onClick={() => go(-1)} aria-label="이전 사진" className="inline-flex size-11 items-center justify-center rounded-full border border-[#111] bg-pop-yellow text-[#111]">
                  <ChevronLeft />
                </button>
                <span className="rounded-full bg-white px-4 py-1.5 whitespace-nowrap text-base font-bold tabular-nums">
                  {open + 1} / {gallery.length}
                </span>
                <button type="button" onClick={() => go(1)} aria-label="다음 사진" className="inline-flex size-11 items-center justify-center rounded-full border border-[#111] bg-pop-yellow text-[#111]">
                  <ChevronRight />
                </button>
                <DialogClose aria-label="닫기" className="inline-flex size-11 items-center justify-center rounded-full border border-[#111] bg-white text-[#111] hover:bg-pop-yellow">
                  <X />
                </DialogClose>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
