import { Suspense } from "react";
import { MypageNav } from "@/components/mypage/mypage-nav";
import { Skeleton } from "@/components/ui/skeleton";

// 회원 영역 공통 레이아웃. 각 화면이 pageUser()로 로그인을 확인한다 (IA 5장).
export default function MypageLayout({ children }: LayoutProps<"/mypage">) {
  return (
    <div className="mx-auto grid max-w-[1160px] gap-6 px-[18px] pt-10 pb-24 md:grid-cols-[220px_1fr] md:gap-12 md:px-6 md:pt-14 md:pb-32">
      <aside className="min-w-0">
        <p className="mb-5 hidden font-heading text-4xl md:block">마이페이지</p>
        <MypageNav />
      </aside>
      <div className="min-w-0">
        <Suspense fallback={<Skeleton className="h-64 w-full rounded-2xl" />}>{children}</Suspense>
      </div>
    </div>
  );
}
