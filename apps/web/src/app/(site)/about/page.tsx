import type { Metadata } from "next";
import Image from "next/image";
import { PageBody, PageHeader } from "@/components/common/page-header";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "문화비축기지란",
  description: "1978년 지은 석유비축기지가 시민의 문화공원이 되기까지, 문화비축기지의 역사와 재생 이야기를 소개합니다.",
  path: "/about",
});

const history = [
  { year: "1973", text: "제1차 석유파동으로 에너지 위기를 겪음" },
  { year: "1978", text: "서울 시민이 한 달 쓸 수 있는 6,907만 리터 규모의 석유탱크 5기 완공" },
  { year: "2000", text: "상암 월드컵경기장 건설로 안전 문제가 생겨 폐쇄, 유휴지로 남음" },
  { year: "2013", text: "공간 활용 시민 아이디어 공모전" },
  { year: "2017", text: "9월, 문화비축기지로 개관" },
];

const yearColors = ["bg-pop-orange", "bg-pop-yellow", "bg-pop-pink", "bg-pop-blue", "bg-pop-mint"];

// SCR-010
export default function AboutPage() {
  return (
    <>
      <PageHeader title="문화비축기지란" description="석유에서 문화로(Oil to Culture)" crumbs={[{ label: "공원소개" }, { label: "문화비축기지란" }]} />
      <PageBody>
        <Image src="/images/terrace_2_big.jpg" alt="색이 다른 철판을 이어 붙인 T6 커뮤니티센터" width={1200} height={772} priority className="aspect-[4/3] w-full rounded-2xl border object-cover shadow-pop md:aspect-[21/9]" />
        <section className="mt-10 grid gap-x-12 gap-y-4 md:mt-16 md:grid-cols-2">
          <h2 className="title-lg">40년 동안 닫혀 있던 석유비축기지가 시민의 공원이 되었습니다</h2>
          <p className="text-[17px] leading-relaxed md:pt-2">
            2017년, 월드컵공원 옆에서 오랫동안 베일에 싸여 있던 마포석유비축기지가 문화비축기지라는 이름으로 시민에게 문을 열었습니다.
          </p>
        </section>

        <section className="mt-16 md:mt-24" aria-labelledby="history">
          <h2 id="history" className="title-lg">
            걸어온 길
          </h2>
          <ol className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {history.map((h, i) => (
              <li key={h.year} className={`surface rounded-2xl border border-foreground p-6 ${yearColors[i]}`}>
                <p className="font-heading text-5xl">{h.year}</p>
                <p className="mt-3 leading-relaxed font-semibold">{h.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="surface mt-16 rounded-2xl border border-foreground bg-pop-yellow p-7 md:mt-24 md:p-12" aria-labelledby="eco">
          <h2 id="eco" className="title-lg">
            시민을 위한 친환경 복합문화공간
          </h2>
          <div className="mt-6 max-w-[52em] space-y-3 text-[17px] leading-relaxed font-medium">
            <p>석유를 보관하던 탱크는 복합문화공간과 공연장, 전시관이 되었고, 해체한 탱크의 철판은 새로 지은 T6 커뮤니티센터의 외장재로 다시 쓰였습니다.</p>
            <p>비어 있던 마당은 아이들이 뛰어노는 문화마당이 되었고, 탱크 뒤편 매봉산 둘레길에서는 토끼와 청설모, 오색딱따구리와 박새를 만날 수 있습니다.</p>
            <p>이곳에서 축제와 시장, 전시, 공연, 체험 프로그램과 워크숍이 열립니다.</p>
          </div>
        </section>
      </PageBody>
    </>
  );
}
