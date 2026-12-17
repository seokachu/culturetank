"use client";

import Image from "next/image";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { gallery } from "@/lib/content";

export function GalleryGrid() {
  const [open, setOpen] = useState<number | null>(null);
  const go = (d: number) => setOpen((i) => (i === null ? i : (i + d + gallery.length) % gallery.length));

  return (
    <>
      <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6">
        {gallery.map((g, i) => (
          <li key={g.src} className={i === 0 ? "col-span-2 row-span-2" : ""}>
            <button type="button" onClick={() => setOpen(i)} className="group block size-full overflow-hidden rounded-2xl border shadow-pop transition-transform hover:-rotate-1" aria-label={`${g.alt} 크게 보기`}>
              <Image src={g.src} alt={g.alt} width={1200} height={800} className="size-full object-cover transition-transform duration-300 group-hover:scale-105" />
            </button>
          </li>
        ))}
      </ul>

      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-w-[min(1100px,95vw)] gap-3 border-0 bg-transparent p-0 shadow-none ring-0 sm:max-w-[min(1100px,95vw)]">
          {open !== null && (
            <>
              <DialogTitle className="sr-only">{gallery[open].alt}</DialogTitle>
              <Image src={gallery[open].src} alt={gallery[open].alt} width={1200} height={800} className="max-h-[80vh] w-full object-contain" />
              <div className="flex items-center justify-center gap-3 text-white">
                <button type="button" onClick={() => go(-1)} aria-label="이전 사진" className="inline-flex size-11 items-center justify-center rounded-full border border-[#111] bg-pop-yellow text-[#111]">
                  <ChevronLeft />
                </button>
                <span className="tabular-nums">
                  {open + 1} / {gallery.length}
                </span>
                <button type="button" onClick={() => go(1)} aria-label="다음 사진" className="inline-flex size-11 items-center justify-center rounded-full border border-[#111] bg-pop-yellow text-[#111]">
                  <ChevronRight />
                </button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
