import { connection } from "next/server";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getCurrentUser } from "@/server/session";
import { agreeTerms } from "@/server/services/me";

export const metadata: Metadata = { title: "약관 동의" };

async function AgreementForm({ searchParams }: { searchParams: PageProps<"/agreements">["searchParams"] }) {
  await connection();
  const sp = await searchParams;
  const next = typeof sp.next === "string" && sp.next.startsWith("/") && !sp.next.startsWith("//") ? sp.next : "/mypage";
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  if (user.agreedTermsAt) redirect(next);

  return (
    <form
      action={async () => {
        "use server";
        const u = await getCurrentUser();
        if (u) await agreeTerms(u);
        redirect(next);
      }}
      className="mt-8 space-y-4"
    >
      <ul className="divide-y rounded-2xl border">
        {[
          ["/terms", "이용약관"],
          ["/privacy", "개인정보 처리방침"],
        ].map(([href, label]) => (
          <li key={href} className="flex items-center justify-between p-4">
            <span>
              <span className="text-brand">[필수]</span> {label}
            </span>
            <Link href={href} target="_blank" className="text-sm text-muted-foreground underline underline-offset-4">
              보기
            </Link>
          </li>
        ))}
      </ul>
      <button type="submit" className="h-14 w-full rounded-full bg-primary text-base text-primary-foreground hover:bg-brand-strong">
        모두 동의하고 시작하기
      </button>
    </form>
  );
}

// FN-070 처리 흐름 2: 처음 로그인하면 약관 동의를 한 번 받는다 (API-052)
export default function AgreementsPage({ searchParams }: PageProps<"/agreements">) {
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-3xl text-brand">환영해요!</h1>
      <p className="mt-2 text-muted-foreground">서비스를 쓰려면 아래 약관에 동의해 주세요.</p>
      <Suspense>
        <AgreementForm searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
