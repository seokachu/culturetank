import { MypageNav } from "@/components/mypage/mypage-nav";

// 회원 영역 공통 레이아웃. Auth.js 연결 후 비회원은 /login?next= 로 보낸다 (IA 5장).
export default function MypageLayout({ children }: LayoutProps<"/mypage">) {
  return (
    <div className="mx-auto grid max-w-[1000px] gap-6 px-4 py-8 md:grid-cols-[200px_1fr] md:gap-10 md:px-6 md:py-12">
      <aside>
        <p className="mb-4 hidden font-heading text-2xl text-brand md:block">마이페이지</p>
        <MypageNav />
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
