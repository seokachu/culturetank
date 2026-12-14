import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Heart, MessageSquareText, Shield } from "lucide-react";
import { ThemeSetting } from "@/components/mypage/theme-setting";
import { AccountActions } from "@/components/mypage/account-actions";
import { favoriteEventIds, inquiries, sampleUser } from "@/lib/sample-data";

export const metadata: Metadata = { title: "마이페이지" };

const providerLabel = { kakao: "카카오", google: "Google", apple: "Apple" };

// SCR-070 마이페이지 (FN-072 탈퇴, FN-104 테마)
export default function MypagePage() {
  const myInquiries = inquiries.filter((q) => q.author === sampleUser.name);
  return (
    <div className="space-y-8">
      <section className="flex items-center gap-4 rounded-[24px_0_24px_24px] bg-brand-subtle p-6">
        <span className="flex size-14 items-center justify-center rounded-full bg-primary font-heading text-2xl text-primary-foreground" aria-hidden>
          {sampleUser.name[0]}
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="font-sans text-xl font-bold">{sampleUser.name}님</h1>
          <p className="truncate text-sm text-muted-foreground">
            {providerLabel[sampleUser.provider]} 로그인 · {sampleUser.email}
          </p>
        </div>
        {sampleUser.role === "ADMIN" && (
          <Link href="/admin" className="inline-flex h-10 items-center gap-1 rounded-full bg-background px-4 text-sm hover:text-brand">
            <Shield className="size-4" /> 관리자
          </Link>
        )}
      </section>

      <div className="grid grid-cols-2 gap-3">
        <Link href="/mypage/inquiry" className="rounded-2xl border p-5 hover:border-brand">
          <MessageSquareText className="size-5 text-brand" aria-hidden />
          <p className="mt-3 text-sm text-muted-foreground">내 문의</p>
          <p className="text-2xl font-bold">{myInquiries.length}</p>
        </Link>
        <Link href="/mypage/favorite" className="rounded-2xl border p-5 hover:border-brand">
          <Heart className="size-5 text-brand" aria-hidden />
          <p className="mt-3 text-sm text-muted-foreground">관심 행사</p>
          <p className="text-2xl font-bold">{favoriteEventIds.length}</p>
        </Link>
      </div>

      <section aria-labelledby="theme-title">
        <h2 id="theme-title" className="mb-3 font-sans text-lg font-semibold">
          화면 모드
        </h2>
        <ThemeSetting />
      </section>

      <section aria-labelledby="etc-title">
        <h2 id="etc-title" className="mb-1 font-sans text-lg font-semibold">
          기타
        </h2>
        <ul className="divide-y border-y">
          {[
            ["/terms", "이용약관"],
            ["/privacy", "개인정보 처리방침"],
          ].map(([href, label]) => (
            <li key={href}>
              <Link href={href} className="flex min-h-13 items-center justify-between py-3 hover:text-brand">
                {label} <ChevronRight className="size-4 text-muted-foreground" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <AccountActions />
    </div>
  );
}
