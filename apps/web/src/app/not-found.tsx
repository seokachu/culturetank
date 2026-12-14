import Link from "next/link";

// SCR-092 404
export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-4 text-center">
      <p className="font-heading text-8xl text-brand/25">404</p>
      <h1 className="mt-2 text-2xl">페이지를 찾을 수 없어요</h1>
      <p className="mt-2 text-muted-foreground">주소가 바뀌었거나 삭제된 페이지예요.</p>
      <div className="mt-8 flex gap-2">
        <Link href="/" className="inline-flex h-12 items-center rounded-full bg-primary px-6 text-primary-foreground">
          홈으로
        </Link>
        <Link href="/search" className="inline-flex h-12 items-center rounded-full border px-6 hover:border-brand">
          검색하기
        </Link>
      </div>
    </main>
  );
}
