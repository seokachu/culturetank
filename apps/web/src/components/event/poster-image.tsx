"use client";

import { useState } from "react";
import { EventImage } from "@/components/event/event-image";

// 공식 포스터를 받지 못하면(주최 측 삭제, 서버 차단) 그린 포스터로 바꾼다
export function PosterImage({ fallback, ...props }: React.ComponentProps<typeof EventImage> & { fallback: React.ReactNode }) {
  const [failed, setFailed] = useState(false);
  if (failed) return fallback;
  return (
    <EventImage
      {...props}
      onError={() => setFailed(true)}
      // 화면이 준비되기 전에 이미 실패한 경우
      ref={(img) => {
        if (img?.complete && img.naturalWidth === 0 && img.currentSrc) setFailed(true);
      }}
    />
  );
}
