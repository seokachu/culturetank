import type { Metadata } from "next";
import Image from "next/image";
import { Download } from "lucide-react";
import { PageBody, PageHeader } from "@/components/common/page-header";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "리플렛",
  description: "문화비축기지 안내 리플렛을 한국어, 영어, 일본어, 중국어로 소개합니다.",
  path: "/leaflet",
});

const files = [
  { lang: "한국어", code: "ko" },
  { lang: "English", code: "en" },
  { lang: "日本語", code: "ja" },
  { lang: "中文", code: "zh" },
];

// SCR-040 리플렛 (파일은 R2 공개 버킷에 올린 뒤 주소를 연결한다)
export default function LeafletPage() {
  return (
    <>
      <PageHeader title="리플렛" description="공원 안내 리플렛을 네 가지 언어로 받아 보세요." crumbs={[{ label: "공원소개" }, { label: "리플렛" }]} />
      <PageBody>
        <div className="grid items-center gap-8 md:grid-cols-2 md:gap-12">
          <Image src="/images/leaflet_bg.jpg" alt="문화비축기지 리플렛 표지" width={700} height={488} className="w-full rounded-2xl border shadow-pop" />
          <ul className="grid gap-5">
            {files.map((f) => (
              <li key={f.code}>
                <a
                  href={`#leaflet-${f.code}`}
                  aria-disabled
                  className="box box-link flex h-20 items-center justify-between px-6 text-xl font-extrabold"
                >
                  <span>
                    {f.lang} <span className="ml-1 text-sm">PDF</span>
                  </span>
                  <Download className="size-5" aria-label="다운로드" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </PageBody>
    </>
  );
}
