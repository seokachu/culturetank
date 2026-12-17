import type { Metadata } from "next";
import { PageBody, PageHeader } from "@/components/common/page-header";
import { TankGuide } from "@/components/tank/tank-map";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "공원안내",
  description: "문화마당 T0부터 커뮤니티센터 T6까지, 일곱 공간을 지도에서 골라 사진과 설명으로 둘러보세요.",
  path: "/park-info",
});

// SCR-011 공원안내 (T0~T6, FN-020)
export default function ParkInfoPage() {
  return (
    <>
      <PageHeader title="공원안내" description="지도에서 가고 싶은 곳을 골라 보세요." crumbs={[{ label: "공원소개" }, { label: "공원안내" }]} />
      <PageBody>
        <TankGuide />
      </PageBody>
    </>
  );
}
