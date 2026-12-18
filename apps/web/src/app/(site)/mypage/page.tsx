import { WebOnly } from "@/components/common/web-only";
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Heart, MessageSquareText, Shield } from "lucide-react";
import { NicknameForm } from "@/components/mypage/nickname-form";
import { AccountActions } from "@/components/mypage/account-actions";
import { db } from "@/server/db";
import { pageUser } from "@/server/page-auth";
import { logout } from "@/server/actions";
import { providerLabel } from "@/lib/labels";
import { isDemo } from "@/server/session";
import { privateMetadata } from "@/lib/seo";

export const metadata: Metadata = privateMetadata("마이페이지");

// SCR-070 마이페이지 (FN-072 탈퇴)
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
      <section className="flex items-center gap-4 surface rounded-2xl border border-foreground bg-pop-pink p-6 md:p-8">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-full border border-[#111] bg-primary font-heading text-2xl text-primary-foreground" aria-hidden>
          {(user.name ?? "회")[0]}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-3">
            <h1 className="min-w-0 text-3xl break-words md:text-4xl">{user.name ?? "회원"}님</h1>
            <NicknameForm name={user.name ?? ""} />
          </div>
          <p className="mt-1 truncate text-sm font-semibold">
            {provider} 로그인{user.email && ` · ${user.email}`}
          </p>
        </div>
        {(user.role === "ADMIN" || isDemo(user)) && (
          <WebOnly>
          <Link href="/admin" className="inline-flex h-11 shrink-0 items-center gap-1 rounded-full border border-[#111] bg-white px-4 text-sm font-bold hover:bg-pop-yellow">
            <Shield className="size-4" /> 관리자
          </Link>
          </WebOnly>
        )}
      </section>

      <div className="grid grid-cols-2 gap-5">
        <Link href="/mypage/inquiry" className="box box-link p-5 [&_*]:text-inherit">
          <MessageSquareText className="size-5 text-brand" aria-hidden />
          <p className="mt-3 font-bold">내 문의</p>
          <p className="font-heading text-5xl">{inquiryCount}</p>
        </Link>
        <Link href="/mypage/favorite" className="box box-link p-5 [&_*]:text-inherit">
          <Heart className="size-5 text-brand" aria-hidden />
          <p className="mt-3 font-bold">관심 행사</p>
          <p className="font-heading text-5xl">{favoriteCount}</p>
        </Link>
      </div>

      <section aria-labelledby="etc-title">
        <h2 id="etc-title" className="mb-1 text-2xl">
          기타
        </h2>
        <ul className="divide-y border-y">
          {[
            ["/terms", "이용약관"],
            ["/privacy", "개인정보 처리방침"],
          ].map(([href, label]) => (
            <li key={href}>
              <Link href={href} className="flex min-h-13 items-center justify-between px-2 py-3 font-bold hover:bg-accent hover:text-accent-foreground">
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
