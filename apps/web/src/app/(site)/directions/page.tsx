import type { Metadata } from "next";
import { Bus, Car, MapPin, Phone, TrainFront } from "lucide-react";
import { PageBody, PageHeader } from "@/components/common/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DirectionsSheet } from "@/components/directions/directions-sheet";
import { ParkMap } from "@/components/directions/park-map";
import { buses, PARK, type BusType } from "@/lib/sample-data";

export const metadata: Metadata = { title: "오시는길" };

const busColor: Record<BusType, string> = { 간선: "bg-bus-blue", 지선: "bg-bus-green", 광역: "bg-bus-red" };

// SCR-012 오시는길 (FN-021, FN-022)
export default function DirectionsPage() {
  return (
    <>
      <PageHeader title="오시는길" crumbs={[{ label: "공원소개" }, { label: "오시는길" }]} />
      <PageBody>
        <div className="grid gap-8 lg:grid-cols-[3fr_2fr]">
          <ParkMap />
          <div className="space-y-4">
            <p className="flex items-start gap-2 text-lg">
              <MapPin className="mt-1 size-5 shrink-0 text-brand" aria-hidden />
              {PARK.address}
            </p>
            <p className="flex items-center gap-2">
              <Phone className="size-5 shrink-0 text-brand" aria-hidden />
              <a href={`tel:${PARK.phone}`} className="underline-offset-4 hover:underline">
                {PARK.phone}
              </a>
            </p>
            <DirectionsSheet />
          </div>
        </div>

        <Tabs defaultValue="subway" className="mt-12">
          <TabsList variant="line" className="h-12 w-full justify-start border-b">
            <TabsTrigger value="subway" className="h-12 flex-none px-4 text-base">
              <TrainFront /> 지하철
            </TabsTrigger>
            <TabsTrigger value="bus" className="h-12 flex-none px-4 text-base">
              <Bus /> 버스
            </TabsTrigger>
            <TabsTrigger value="car" className="h-12 flex-none px-4 text-base">
              <Car /> 자가용
            </TabsTrigger>
          </TabsList>

          <TabsContent value="subway" className="pt-6">
            <h2 className="font-sans text-lg font-semibold">6호선 월드컵경기장역</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed">
              <li>2번 출구 → 후문 방향 산책로로 약 500m (7분)</li>
              <li>1번 출구 → 정문 방향, 월드컵경기장 사거리 횡단보도 건너 약 800m (10분)</li>
            </ul>
          </TabsContent>

          <TabsContent value="bus" className="pt-6">
            <p className="mb-4">정류장: 월드컵경기장서측.문화비축기지</p>
            <ul className="divide-y rounded-2xl border">
              {buses.map((b) => (
                <li key={b.no} className="flex items-center gap-3 p-4">
                  <span className={`inline-flex min-w-16 justify-center rounded-full px-3 py-1 font-semibold text-white ${busColor[b.type]}`}>{b.no}</span>
                  <span className="w-10 shrink-0 text-sm text-muted-foreground">{b.type}</span>
                  <span className="text-[15px]">{b.route}</span>
                </li>
              ))}
            </ul>
          </TabsContent>

          <TabsContent value="car" className="pt-6">
            <dl className="grid gap-4 sm:grid-cols-2">
              {[
                ["운영시간", "24시간, 요금은 09:00~22:00에만 받음 (연중무휴)"],
                ["주차면수", "총 42면 (장애인 2, 임산부 1, 여성우선 4, 전기차 1 포함)"],
                ["요금", "승용차 5분당 150원, 중형차(11인승) 5분당 300원"],
                ["할인", "장애인·국가유공자 80%, 경차·저공해차 50%, 다둥이 30~50%"],
              ].map(([k, v]) => (
                <div key={k} className="rounded-2xl bg-muted p-5">
                  <dt className="font-semibold">{k}</dt>
                  <dd className="mt-1 text-muted-foreground">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-sm text-rose-text">주차 공간이 좁고 주말에는 길이 막히니 대중교통을 이용해 주세요.</p>
          </TabsContent>
        </Tabs>
      </PageBody>
    </>
  );
}
