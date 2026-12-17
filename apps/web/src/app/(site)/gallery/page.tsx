import type { Metadata } from "next";
import { PageBody, PageHeader } from "@/components/common/page-header";
import { GalleryGrid } from "@/components/gallery/gallery-grid";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "공원전경",
  description: "탱크와 매봉산, 밤에 불을 밝힌 공원까지 문화비축기지의 모습을 사진으로 먼저 둘러보세요.",
  path: "/gallery",
});

// SCR-041 공원전경
export default function GalleryPage() {
  return (
    <>
      <PageHeader title="공원전경" description="가 보기 전에 사진으로 먼저 둘러보세요." crumbs={[{ label: "공원소개" }, { label: "공원전경" }]} />
      <PageBody>
        <GalleryGrid />
      </PageBody>
    </>
  );
}
