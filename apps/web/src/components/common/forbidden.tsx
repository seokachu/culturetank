import Link from "next/link";
import { ShieldX } from "lucide-react";

// 회원이 관리자 화면에 들어왔을 때 (IA 5장: 403 안내)
export function Forbidden() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
      <ShieldX className="size-14 text-muted-foreground" aria-hidden />
      <h1 className="mt-6 text-2xl">접근 권한이 없어요</h1>
      <p className="mt-2 text-muted-foreground">관리자만 볼 수 있는 화면이에요.</p>
      <Link href="/" className="mt-8 inline-flex h-12 items-center rounded-full bg-primary px-6 text-primary-foreground">
        홈으로
      </Link>
    </div>
  );
}
