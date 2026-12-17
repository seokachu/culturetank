"use client";

import { Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function ShareButton({ title }: { title: string }) {
  async function share() {
    const url = location.href;
    if (navigator.share) {
      await navigator.share({ title, url }).catch(() => {});
    } else {
      await navigator.clipboard.writeText(url);
      toast("주소를 복사했어요");
    }
  }
  return (
    <Button variant="outline" size="icon" onClick={share} aria-label="공유하기" className="size-12 rounded-full">
      <Share2 className="size-5" />
    </Button>
  );
}
