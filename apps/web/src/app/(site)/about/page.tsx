import type { Metadata } from "next";
import Image from "next/image";
import { PageBody, PageHeader } from "@/components/common/page-header";

export const metadata: Metadata = { title: "문화비축기지란" };

const history = [
  { year: "1973", text: "제1차 석유파동으로 에너지 위기를 겪음" },
  { year: "1978", text: "서울 시민이 한 달 쓸 수 있는 6,907만 리터 규모의 석유탱크 5기 완공" },
  { year: "2000", text: "상암 월드컵경기장 건설로 안전 문제가 생겨 폐쇄, 유휴지로 남음" },
  { year: "2013", text: "공간 활용 시민 아이디어 공모전" },
  { year: "2017", text: "9월, 문화비축기지로 개관" },
];

// SCR-010
export default function AboutPage() {
  return (
    <>
      <PageHeader title="문화비축기지란" description="석유에서 문화로(Oil to Culture)" crumbs={[{ label: "공원소개" }, { label: "문화비축기지란" }]} />
      <PageBody>
        <section className="grid items-center gap-8 md:grid-cols-2 md:gap-12">
          <div>
            <h2 className="text-2xl leading-snug md:text-3xl">
              40년 동안 닫혀 있던 석유비축기지가
              <br />
              <span className="text-brand">시민의 문화공원</span>이 되었습니다
            </h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              2017년, 월드컵공원 옆에서 오랫동안 베일에 싸여 있던 마포석유비축기지가 문화비축기지라는 이름으로 시민에게 문을 열었습니다.
            </p>
          </div>
          <Image src="/images/terrace_6_big.jpg" alt="문화비축기지 전경" width={1200} height={900} className="rounded-[24px_0_24px_24px] object-cover" />
        </section>

        <section className="mt-16" aria-labelledby="history">
          <h2 id="history" className="text-2xl md:text-3xl">
            걸어온 길
          </h2>
          <ol className="mt-6 border-l-2 border-brand/30 pl-6">
            {history.map((h) => (
              <li key={h.year} className="relative pb-8 last:pb-0">
                <span className="absolute top-1.5 -left-[31px] size-3 rounded-full bg-primary ring-4 ring-background" aria-hidden />
                <p className="font-heading text-xl text-brand">{h.year}</p>
                <p className="mt-1">{h.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-16 rounded-[24px_0_24px_24px] bg-bg-subtle p-6 md:p-10" aria-labelledby="eco">
          <h2 id="eco" className="text-2xl md:text-3xl">
            시민을 위한 친환경 복합문화공간
          </h2>
          <div className="mt-4 space-y-3 leading-relaxed">
            <p>석유를 보관하던 탱크는 복합문화공간과 공연장, 전시관이 되었고, 해체한 탱크의 철판은 새로 지은 T6 커뮤니티센터의 외장재로 다시 쓰였습니다.</p>
            <p>비어 있던 마당은 아이들이 뛰어노는 문화마당이 되었고, 탱크 뒤편 매봉산 둘레길에서는 토끼와 청설모, 오색딱따구리와 박새를 만날 수 있습니다.</p>
            <p>이곳에서 축제와 시장, 전시, 공연, 체험 프로그램과 워크숍이 열립니다.</p>
          </div>
        </section>
      </PageBody>
    </>
  );
}
