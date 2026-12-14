import { WebOnly } from "@/components/common/web-only";
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Heart, MessageSquareText, Shield } from "lucide-react";
import { ThemeSetting } from "@/components/mypage/theme-setting";
import { AccountActions } from "@/components/mypage/account-actions";
import { db } from "@/server/db";
import { pageUser } from "@/server/page-auth";
import { logout } from "@/server/actions";
import { providerLabel } from "@/lib/labels";

export const metadata: Metadata = { title: "마이페이지" };

// SCR-070 마이페이지 (FN-072 탈퇴, FN-104 테마)
export default async function MypagePage() {
  const user = await pageUser("/mypage");
  const [inquiryCount, favoriteCount, account] = await Promise.all([
    db.inquiry.count({ where: { userId: user.id } }),
    db.eventFavorite.count({ where: { userId: user.id } }),
    db.account.findFirst({ where: { userId: user.id }, select: { provider: true } }),
  ]);
  const provider = providerLabel[account?.provider ?? "dev-login"];

  return (
    <div className="space-y-8">
      <section className="flex items-center gap-4 rounded-[24px_0_24px_24px] bg-brand-subtle p-6">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary font-heading text-2xl text-primary-foreground" aria-hidden>
          {(user.name ?? "회")[0]}
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="font-sans text-xl font-bold">{user.name ?? "회원"}님</h1>
          <p className="truncate text-sm text-muted-foreground">
            {provider} 로그인{user.email && ` · ${user.email}`}
          </p>
        </div>
        {user.role === "ADMIN" && (
          <WebOnly>
          <Link href="/admin" className="inline-flex h-10 shrink-0 items-center gap-1 rounded-full bg-background px-4 text-sm hover:text-brand">
            <Shield className="size-4" /> 관리자
          </Link>
          </WebOnly>
        )}
      </section>

      <div className="grid grid-cols-2 gap-3">
        <Link href="/mypage/inquiry" className="rounded-2xl border p-5 hover:border-brand">
          <MessageSquareText className="size-5 text-brand" aria-hidden />
          <p className="mt-3 text-sm text-muted-foreground">내 문의</p>
          <p className="text-2xl font-bold">{inquiryCount}</p>
        </Link>
        <Link href="/mypage/favorite" className="rounded-2xl border p-5 hover:border-brand">
          <Heart className="size-5 text-brand" aria-hidden />
          <p className="mt-3 text-sm text-muted-foreground">관심 행사</p>
          <p className="text-2xl font-bold">{favoriteCount}</p>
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

      <AccountActions logout={logout} />
    </div>
  );
}
