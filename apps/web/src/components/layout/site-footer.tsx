import Link from "next/link";
import { WebOnly } from "@/components/common/web-only";
import { PARK } from "@/lib/content";

const link = "inline-flex min-h-11 items-center decoration-[3px] underline-offset-4 hover:underline focus-visible:outline-3 focus-visible:outline-[#111]";

// 모든 화면 공통 팝 푸터 (ADR-0013).
export function SiteFooter() {
  return (
    <footer className="mt-auto bg-[#ffd83d] pt-14 pb-16 font-bold text-[#111]">
      <div className="mx-auto flex max-w-[1360px] flex-wrap justify-between gap-6 px-[18px] min-[901px]:px-6">
        <div>
          <p className="font-[family-name:var(--font-black-han)] text-[clamp(40px,6vw,84px)] leading-none font-normal tracking-[-0.01em]">문화비축기지</p>
          <p className="mt-4 text-sm leading-normal">
            {PARK.address},{" "}
            <a href={`tel:${PARK.phone}`} className="underline-offset-4 hover:underline focus-visible:outline-3 focus-visible:outline-[#111]">
              {PARK.phone}
            </a>
            <br />
            개인 포트폴리오로 만든 비공식 리디자인 사이트이며, 실제 공원 운영과 관계없습니다.
            <br />
            {/* Open-Meteo 이용 조건(CC BY 4.0)에 따른 출처 표시 */}
            날씨 자료:{" "}
            <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline focus-visible:outline-3 focus-visible:outline-[#111]">
              Open-Meteo
            </a>
          </p>
        </div>
        <ul>
          <li>
            <Link href="/privacy" className={link}>
              개인정보 처리방침
            </Link>
          </li>
          <li>
            <Link href="/terms" className={link}>
              이용약관
            </Link>
          </li>
          <WebOnly>
            <li>
              <a href="/v1/index.html" className={link}>
                2021년 버전(v1) 보기
              </a>
            </li>
          </WebOnly>
        </ul>
      </div>
    </footer>
  );
}
