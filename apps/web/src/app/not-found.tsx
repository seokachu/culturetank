import Link from "next/link";

// SCR-092 404
export default function NotFound() {
  return (
    <main className="surface flex min-h-screen flex-col items-center justify-center bg-pop-mint px-[18px] py-16 text-center">
      <p className="font-heading text-[clamp(8rem,30vw,20rem)] leading-none text-pop-yellow [-webkit-text-stroke:14px_#111] [paint-order:stroke_fill]">404</p>
      <h1 className="mt-4 text-[clamp(2rem,6vw,4rem)] leading-tight">여긴 빈 탱크예요</h1>
      <p className="mt-3 text-lg font-semibold">페이지를 찾을 수 없어요. 주소가 바뀌었거나 삭제됐어요.</p>
      <div className="mt-8 flex gap-3">
        <Link href="/" className="btn">
          홈으로
        </Link>
        <Link href="/search" className="btn btn-white">
          검색하기
        </Link>
      </div>
    </main>
  );
}
