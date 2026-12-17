import type { Metadata } from "next";
import { Bus, Car, MapPin, Phone, TrainFront } from "lucide-react";
import { PageBody, PageHeader } from "@/components/common/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DirectionsSheet } from "@/components/directions/directions-sheet";
import { SubwayLine } from "@/components/directions/subway-line";
import { ParkMap } from "@/components/directions/park-map";
import { busStops, PARK, type BusType } from "@/lib/content";
import { pageMetadata, placeJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/common/json-ld";

export const metadata: Metadata = pageMetadata({
  title: "오시는길",
  description: "서울 마포구 증산로 87. 6호선 월드컵경기장역에서 걸어서 약 10분, 버스와 주차, 지도 앱 길찾기를 안내합니다.",
  path: "/directions",
});

const busColor: Record<BusType, string> = { 간선: "bg-bus-blue", 지선: "bg-bus-green", 광역: "bg-bus-red", 마을: "bg-bus-green" };

// SCR-012 오시는길 (FN-021, FN-022)
export default function DirectionsPage() {
  return (
    <>
      <JsonLd data={placeJsonLd} />
      <PageHeader title="오시는길" crumbs={[{ label: "공원소개" }, { label: "오시는길" }]} />
      <PageBody>
        <div className="grid gap-8 lg:grid-cols-[3fr_2fr]">
          <ParkMap />
          <div className="box flex flex-col justify-center gap-4 p-6 md:p-8">
            <p className="flex items-start gap-2 text-xl font-extrabold md:text-2xl">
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

        <Tabs defaultValue="subway" className="mt-16">
          <TabsList variant="line">
            <TabsTrigger value="subway">
              <TrainFront /> 지하철
            </TabsTrigger>
            <TabsTrigger value="bus">
              <Bus /> 버스
            </TabsTrigger>
            <TabsTrigger value="car">
              <Car /> 자가용
            </TabsTrigger>
          </TabsList>

          <TabsContent value="subway" className="box mt-8 p-6 md:p-8">
            <SubwayLine />
          </TabsContent>

          <TabsContent value="bus" className="box mt-8 p-6 md:p-8">
            <div className="divide-y">
              {busStops.map((s) => (
                <section key={s.name} className="py-5 first:pt-0 last:pb-0">
                  <h2 className="font-sans text-lg font-bold">{s.name}</h2>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {s.buses.map((b) => (
                      <li key={b.no} className={`inline-flex min-w-16 justify-center gap-1.5 rounded-full px-3 py-1 font-bold text-white ${busColor[b.type]}`}>
                        <span className="font-medium">{b.type}</span> {b.no}
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="car" className="box mt-8 px-6 pt-2 pb-6 md:px-8">
            <dl className="divide-y">
              {[
                ["운영시간", "24시간, 요금은 09:00~22:00에만 받음 (연중무휴)"],
                ["주차면수", "총 107면 (일반 65, 확장형 33, 경차 5, 장애인 4)"],
                ["요금", "승용차 5분당 150원, 중형차 5분당 300원"],
                ["할인", "장애인·국가유공자 80%, 경차·저공해차 50%, 다둥이 30~50%"],
              ].map(([k, v]) => (
                <div key={k} className="grid gap-x-10 gap-y-1 py-5 md:grid-cols-[10rem_1fr]">
                  <dt className="font-bold">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <p className="border-t pt-5 font-semibold text-brand">주차 공간이 좁고 주말에는 길이 막히니 대중교통을 이용해 주세요.</p>
          </TabsContent>
        </Tabs>
      </PageBody>
    </>
  );
}
