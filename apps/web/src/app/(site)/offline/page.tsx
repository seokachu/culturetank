import type { Metadata } from "next";
import { WifiOff } from "lucide-react";
import { RetryButton } from "@/components/common/retry-button";
import { privateMetadata } from "@/lib/seo";

export const metadata: Metadata = privateMetadata("연결 끊김");

// SCR-093 오프라인 안내 (앱 웹뷰가 연결 실패 시 보여줌)
export default function OfflinePage() {
  return (
    <div className="mx-auto flex max-w-sm flex-col items-center px-4 py-24 text-center">
      <WifiOff className="size-16" aria-hidden />
      <h1 className="mt-6 text-4xl">인터넷 연결이 끊겼어요</h1>
      <p className="mt-3 text-lg font-semibold">연결 상태를 확인한 뒤 다시 시도해 주세요.</p>
      <RetryButton />
    </div>
  );
}
