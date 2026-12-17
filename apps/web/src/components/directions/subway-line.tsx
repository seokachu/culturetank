// FN-021 지하철: 실제 역 안내판처럼 노선 색 띠 위에 앞뒤 역과 내릴 역을 보여준다
const neighbor = "relative z-10 pt-9 text-sm leading-snug min-[360px]:text-[15px] font-bold before:absolute before:top-0 before:left-1/2 before:size-6 before:-translate-x-1/2 before:rounded-full before:border before:bg-card md:text-lg";

export function SubwayLine() {
  return (
    <>
      <h2 className="flex items-center gap-3 text-2xl md:text-3xl">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-metro-6 font-sans text-[26px] leading-none font-extrabold text-white" aria-hidden>
          6
        </span>
        <span>
          <span className="sr-only">6호선 </span>월드컵경기장역
        </span>
      </h2>

      <ol aria-label="6호선 앞뒤 역" className="relative mt-8 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-x-1 text-center break-keep">
        <li aria-hidden className="absolute inset-x-0 top-[22px] h-5 rounded-full border bg-metro-6" />
        <li className={`${neighbor} mt-5`}>
          디지털
          <wbr />
          미디어시티
        </li>
        <li aria-current="location" className="relative z-10 rounded-full border-[5px] border-metro-6 bg-card px-2.5 py-3 text-base leading-[30px] font-extrabold outline-3 outline-[#111] min-[360px]:px-4 min-[360px]:text-lg min-[360px]:leading-[30px] md:px-10 md:text-2xl md:leading-[30px]">
          월드컵경기장
        </li>
        <li className={`${neighbor} mt-5`}>마포구청</li>
      </ol>

      <p className="mt-8 flex flex-wrap items-center gap-2 text-lg font-bold">
        <span className="inline-flex items-center gap-1.5">
          {[2, 3].map((n) => (
            <span key={n} className="grid size-9 place-items-center rounded-md border bg-pop-yellow text-xl leading-none font-extrabold text-[#111]">
              {n}
            </span>
          ))}
          <span>번 출구에서</span>
        </span>
        <span>걸어서 약 10분</span>
      </p>
      <p className="mt-3 leading-relaxed text-muted-foreground">큰 행사가 있는 날은 일부 길이 통제될 수 있어요. 공지사항을 확인해 주세요.</p>
    </>
  );
}
