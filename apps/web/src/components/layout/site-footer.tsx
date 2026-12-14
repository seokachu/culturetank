import Link from "next/link";
import { PARK } from "@/lib/sample-data";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t bg-muted">
      <div className="mx-auto grid max-w-[1200px] gap-6 px-4 py-10 text-sm text-muted-foreground md:grid-cols-[1fr_auto] md:px-6">
        <div className="space-y-1.5">
          <p className="font-heading text-lg text-foreground">문화비축기지</p>
          <p>
            {PARK.address} · {PARK.phone}
          </p>
          <p>야외 공원 24시간 · 실내 시설 화~일 10:00~18:00 (월요일 휴관)</p>
          <p className="pt-2 text-xs">개인 포트폴리오로 만든 비공식 리디자인 사이트이며, 실제 공원 운영과 관계없습니다.</p>
        </div>
        <ul className="flex flex-wrap items-start gap-x-4 gap-y-1">
          <li>
            <Link href="/privacy" className="inline-flex min-h-11 items-center font-semibold text-foreground hover:text-brand">
              개인정보 처리방침
            </Link>
          </li>
          <li>
            <Link href="/terms" className="inline-flex min-h-11 items-center hover:text-brand">
              이용약관
            </Link>
          </li>
          <li>
            <Link href="/v1/index.html" className="inline-flex min-h-11 items-center hover:text-brand">
              v1 (2021) 보기
            </Link>
          </li>
        </ul>
      </div>
    </footer>
  );
}
