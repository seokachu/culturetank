import type { Metadata } from "next";
import { PageBody, PageHeader } from "@/components/common/page-header";
import { TankGuide } from "@/components/tank/tank-map";

export const metadata: Metadata = { title: "공원안내" };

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
