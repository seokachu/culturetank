import type { Metadata } from "next";
import Link from "next/link";
import { Check, X } from "lucide-react";
import { PageBody, PageHeader } from "@/components/common/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const metadata: Metadata = { title: "이용안내" };

// 항목 이름 + 내용 카드
function InfoCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="box p-6 md:p-8">
      <h3 className="text-xl md:text-2xl">{title}</h3>
      <div className="mt-3 space-y-1.5 leading-relaxed">{children}</div>
    </section>
  );
}

function RuleList({ ok, items }: { ok: boolean; items: string[] }) {
  const Icon = ok ? Check : X;
  return (
    <ul className="space-y-2">
      {items.map((t) => (
        <li key={t} className="flex gap-2">
          <Icon className={`mt-1 size-4 shrink-0 ${ok ? "text-success" : "text-destructive"}`} aria-hidden />
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}

// SCR-020 이용안내
export default function GuidePage() {
  return (
    <>
      <PageHeader
        title="이용안내"
        description="장소를 빌리고 싶다면 문의하기로 남겨 주세요."
        crumbs={[{ label: "공원소식" }, { label: "이용안내" }]}
      />
      <PageBody>
        <Tabs defaultValue="visit">
          <TabsList variant="line">
            <TabsTrigger value="visit">이용 가이드</TabsTrigger>
            <TabsTrigger value="rental">장소사용</TabsTrigger>
            <TabsTrigger value="filming">촬영</TabsTrigger>
            <TabsTrigger value="volunteer">자원활동가</TabsTrigger>
          </TabsList>

          <TabsContent value="visit" className="grid gap-5 pt-8 md:grid-cols-2">
            <InfoCard title="해설사와 함께하는 시민 투어">
              <p>화·목·금·토 10:00, 15:00 (약 60분, 무료)</p>
              <p>안내동 앞에서 출발하고 예약이 필요해요. 문의 02-376-8420</p>
            </InfoCard>
            <InfoCard title="오디오 가이드">
              <p>대여 화~일 10:00~17:00, 안내동</p>
              <p>한국어·영어·일본어·중국어</p>
            </InfoCard>
            <InfoCard title="대여 물품">
              <p>유아차 2대, 휠체어 1대 (안내동 09:00~18:00)</p>
              <p>신분증을 맡기면 무료로 빌릴 수 있어요.</p>
            </InfoCard>
            <InfoCard title="Cafe Tank6">
              <p>2027년 2월 28일까지 겨울 휴업</p>
              <p>T6 지하 2층</p>
            </InfoCard>
          </TabsContent>

          <TabsContent value="rental" className="space-y-8 pt-8">
            <div className="grid gap-5 md:grid-cols-2">
              <InfoCard title="문화마당·산책로">
                <p>행사일 3주 전까지 신청하면 1월, 4월, 7월, 10월에 심의해요.</p>
                <p>행사 시간은 09:00~21:00, 문화마당은 1시간에 141,613원이에요.</p>
                <p>문의: 서울시 02-2133-0425</p>
              </InfoCard>
              <InfoCard title="탱크 T1~T6">
                <p>2025년 4월부터 민간 운영사가 맡고 있어요.</p>
                <p>문의: 더문엔터테인먼트 02-508-2205</p>
              </InfoCard>
            </div>
            <div className="grid gap-5 md:grid-cols-2">
              <section className="rounded-2xl border bg-muted p-6 md:p-8">
                <h3 className="mb-3 text-xl">먼저 승인하는 행사</h3>
                <RuleList ok items={["서울시·국가·지방자치단체가 여는 행사", "공익성이나 상징성이 있는 행사", "공원·생태·문화·예술 행사"]} />
              </section>
              <section className="rounded-2xl border bg-muted p-6 md:p-8">
                <h3 className="mb-3 text-xl">승인하지 않는 행사</h3>
                <RuleList
                  ok={false}
                  items={["다른 행사와 일정이 겹치는 행사", "나무나 시설을 망가뜨릴 수 있는 행사", "공원 질서와 안전을 해칠 수 있는 행사", "소음으로 민원이 생길 수 있는 행사"]}
                />
              </section>
            </div>
            <Link href="/inquiry/new" className="btn">
              장소사용 문의하기
            </Link>
          </TabsContent>

          <TabsContent value="filming" className="space-y-8 pt-8">
            <div className="grid gap-5 md:grid-cols-2">
              <InfoCard title="야외 소규모 촬영">
                <p>설치물 없이 야외에서 하는 작은 촬영. 서울시 공공서비스예약에서 사용일 일주일 전까지 신청해 주세요.</p>
                <p>상업 촬영은 1시간에 13,000원, 비영리 촬영은 무료예요.</p>
              </InfoCard>
              <InfoCard title="공간 점유형 촬영">
                <p>예능·드라마·영화·화보처럼 공간을 독점하는 촬영은 운영사의 승인을 먼저 받아야 해요.</p>
                <p>문의: 더문엔터테인먼트 02-508-2205</p>
              </InfoCard>
            </div>
            <section className="rounded-2xl border bg-muted p-6 md:p-8">
              <h3 className="mb-3 text-xl">촬영이 제한되는 경우</h3>
              <RuleList ok={false} items={["사전에 협의하지 않은 촬영", "시민 이용에 불편을 주는 촬영", "운영 방향에 맞지 않는 촬영", "자연재해 등 부득이한 사유"]} />
            </section>
            <p className="text-sm text-muted-foreground">변경·취소는 예약일 하루 전까지 가능합니다.</p>
          </TabsContent>

          <TabsContent value="volunteer" className="grid gap-5 pt-8 md:grid-cols-2">
            <InfoCard title="시민자원활동가 tankU">
              <p>분야별로 모집해 1년 동안 꾸준히 활동합니다.</p>
              <p>활동: 공간 안내, 전시 해설, 행사 지원, 재능 기부</p>
              <p>혜택: 역량 강화 교육·워크숍, 수료증</p>
            </InfoCard>
            <InfoCard title="일반 자원봉사">
              <p>행사마다 필요할 때 모집하는 짧은 봉사활동입니다.</p>
              <p>활동: 공원 환경 정비, 물품 정리, 행사 운영</p>
              <p>신청: 1365 자원봉사포털</p>
            </InfoCard>
          </TabsContent>
        </Tabs>
      </PageBody>
    </>
  );
}
