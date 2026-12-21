import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Map } from "lucide-react";
import { PageBody, PageHeader } from "@/components/common/page-header";
import { PARK_SITE } from "@/lib/park-news";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "리플렛",
  description: "문화비축기지 공식 안내 자료를 볼 수 있는 곳과 공원 지도를 안내합니다.",
  path: "/leaflet",
});

// SCR-040 리플렛: 공원에서 만든 리플렛은 저작권이 공원에 있어 싣지 않고, 공식 누리집과 직접 그린 지도로 안내한다
export default function LeafletPage() {
  return (
    <>
      <PageHeader title="리플렛" description="공원 안내 자료는 공식 누리집에서 볼 수 있어요." crumbs={[{ label: "공원소개" }, { label: "리플렛" }]} />
      <PageBody>
        <ul className="grid gap-5 md:grid-cols-2">
          <li>
            <a href={PARK_SITE} target="_blank" rel="noopener noreferrer" className="box box-link flex h-full items-center justify-between gap-4 p-6">
              <span>
                <strong className="block text-xl font-extrabold">서울의 공원 누리집</strong>
                <span className="mt-1 block text-muted-foreground">서울시가 운영하는 공식 사이트로 이동해요</span>
              </span>
              <ArrowUpRight className="size-6 shrink-0" aria-hidden />
            </a>
          </li>
          <li>
            <Link href="/park-info" className="box box-link flex h-full items-center justify-between gap-4 p-6">
              <span>
                <strong className="block text-xl font-extrabold">공원 지도 보기</strong>
                <span className="mt-1 block text-muted-foreground">T0부터 T6까지 지도에서 골라 볼 수 있어요</span>
              </span>
              <Map className="size-6 shrink-0" aria-hidden />
            </Link>
          </li>
        </ul>
      </PageBody>
    </>
  );
}
