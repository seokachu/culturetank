import Link from "next/link";
import { PARK } from "@/lib/content";

const link = "inline-flex min-h-11 items-center underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-brand";

export function SiteFooter() {
  return (
    <footer data-site-footer className="mt-auto border-t bg-muted">
      <div className="mx-auto grid max-w-[1200px] gap-8 px-4 pt-12 pb-24 md:grid-cols-[1fr_auto] md:px-6 md:pt-16">
        <div>
          <p data-logo className="font-heading text-2xl">문화비축기지</p>
          <address className="mt-4 leading-relaxed not-italic">
            {PARK.address}
            <br />
            <a href={`tel:${PARK.phone}`} className={link}>
              {PARK.phone}
            </a>
          </address>
        </div>
        <ul className="md:text-right">
          <li>
            <Link href="/privacy" className={`${link} font-bold`}>
              개인정보 처리방침
            </Link>
          </li>
          <li>
            <Link href="/terms" className={link}>
              이용약관
            </Link>
          </li>
          <li>
            <Link href="/v1/index.html" className={link}>
              2021년 버전(v1) 보기
            </Link>
          </li>
        </ul>
        <p className="text-sm text-muted-foreground md:col-span-2">개인 포트폴리오로 만든 비공식 리디자인 사이트이며, 실제 공원 운영과 관계없습니다.</p>
      </div>
    </footer>
  );
}
