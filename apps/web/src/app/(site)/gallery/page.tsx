import type { Metadata } from "next";
import { PageBody, PageHeader } from "@/components/common/page-header";
import { GalleryGrid } from "@/components/gallery/gallery-grid";

export const metadata: Metadata = { title: "공원전경" };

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
