import type { Metadata } from "next";
import Link from "next/link";
import { Check, X } from "lucide-react";
import { PageBody, PageHeader } from "@/components/common/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const metadata: Metadata = { title: "이용안내" };

function InfoCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border p-6">
      <h3 className="font-sans text-lg font-semibold">{title}</h3>
      <div className="mt-2 space-y-1.5 leading-relaxed text-muted-foreground">{children}</div>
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
  const trigger = "h-12 flex-none px-4 text-base";
  return (
    <>
      <PageHeader
        title="이용안내"
        description="장소를 빌리고 싶다면 문의하기로 남겨 주세요."
        crumbs={[{ label: "공원소식" }, { label: "이용안내" }]}
      />
      <PageBody>
        <Tabs defaultValue="visit">
          <TabsList variant="line" className="h-12 w-full justify-start overflow-x-auto border-b">
            <TabsTrigger value="visit" className={trigger}>이용 가이드</TabsTrigger>
            <TabsTrigger value="rental" className={trigger}>장소사용</TabsTrigger>
            <TabsTrigger value="filming" className={trigger}>촬영</TabsTrigger>
            <TabsTrigger value="volunteer" className={trigger}>자원활동가</TabsTrigger>
          </TabsList>

          <TabsContent value="visit" className="grid gap-4 pt-8 md:grid-cols-2">
            <InfoCard title="해설사와 함께하는 시민 투어">
              <p>화~토 14:00, 16:00 (1시간)</p>
              <p>서울시 공공서비스예약에서 &lsquo;문화비축기지&rsquo;를 검색해 신청해 주세요.</p>
            </InfoCard>
            <InfoCard title="오디오 가이드">
              <p>대여 10:00~17:00, 안내동</p>
              <p>한국어·영어·일본어·중국어</p>
            </InfoCard>
            <InfoCard title="대여 물품">
              <p>유모차, 휠체어, 우산을 안내동에서 무료로 빌릴 수 있어요.</p>
            </InfoCard>
            <InfoCard title="Cafe Tank6">
              <p>10:00~19:00 (월요일 휴무)</p>
              <p>T6 지하 2층</p>
            </InfoCard>
          </TabsContent>

          <TabsContent value="rental" className="space-y-6 pt-8">
            <div className="grid gap-4 md:grid-cols-2">
              <InfoCard title="정기모집">
                <p>1차: 11~12월, 다음 해 1~12월 일정 우선 확정</p>
                <p>2차: 1차 이후 빈 공간이 생기면 그해에 한해 모집</p>
              </InfoCard>
              <InfoCard title="수시모집">
                <p>정기모집 기간 밖이라도 사업별로 필요성이 인정되면 받습니다.</p>
              </InfoCard>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <section className="rounded-2xl bg-muted p-6">
                <h3 className="mb-3 font-sans text-lg font-semibold">승인 대상</h3>
                <RuleList ok items={["문화공원 운영 방향에 맞는 행사", "시민의 문화예술 참여를 넓히는 행사", "서울시 운영 취지에 맞는 행사"]} />
              </section>
              <section className="rounded-2xl bg-muted p-6">
                <h3 className="mb-3 font-sans text-lg font-semibold">제한 대상</h3>
                <RuleList
                  ok={false}
                  items={["법령·조례를 위반하는 행사", "건축물·시설 훼손이 우려되는 행사", "특정 종교·정치·상업 목적만 있는 행사", "개인·특정 단체의 홍보 행사"]}
                />
              </section>
            </div>
            <Link href="/inquiry/new" className="inline-flex h-12 items-center rounded-full bg-primary px-6 text-primary-foreground hover:bg-brand-strong">
              장소사용 문의하기
            </Link>
          </TabsContent>

          <TabsContent value="filming" className="space-y-4 pt-8">
            <div className="grid gap-4 md:grid-cols-2">
              <InfoCard title="야외 소규모 촬영">
                <p>설치물 없이 야외에서 하는 작은 촬영. 서울시 공공서비스예약에서 사용일 일주일 전까지 신청해 주세요.</p>
              </InfoCard>
              <InfoCard title="공간 점유형 촬영">
                <p>예능·드라마·영화·화보처럼 공간을 독점하는 촬영. 내부 검토 후 공간과 일정을 협의합니다.</p>
              </InfoCard>
            </div>
            <section className="rounded-2xl bg-muted p-6">
              <h3 className="mb-3 font-sans text-lg font-semibold">촬영이 제한되는 경우</h3>
              <RuleList ok={false} items={["사전에 협의하지 않은 촬영", "시민 이용에 불편을 주는 촬영", "운영 방향에 맞지 않는 촬영", "자연재해 등 부득이한 사유"]} />
            </section>
            <p className="text-sm text-muted-foreground">변경·취소는 예약일 하루 전까지 가능합니다.</p>
          </TabsContent>

          <TabsContent value="volunteer" className="grid gap-4 pt-8 md:grid-cols-2">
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
